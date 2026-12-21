// Post-build step: encrypts the content of password-protected pages.
//
// Pages mark their protected part with <!--protected:start--> … <!--protected:end-->.
// That HTML is encrypted (AES-GCM, key from PBKDF2-SHA256) and replaced with a
// password form; the browser decrypts it when the right password is entered.
//
// Images inside the protected part are embedded in the encrypted HTML.
// Videos (.mp4, .webm, .mov) are too big for that: each one is encrypted
// with the same key into its own .enc file next to the page assets, and the
// browser decrypts it after unlocking, when the video comes into view.
//
// The password comes from the CASE_STUDY_PASSWORD environment variable
// (a GitHub Actions secret). Without it, the content is removed entirely,
// so a protected page is never published in readable form.
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto as crypto } from 'node:crypto';

const DIST = path.resolve('dist');
const START = '<!--protected:start-->';
const END = '<!--protected:end-->';
const ITERATIONS = 250000;
// PAGE_PASSWORD (optional) is the one visitors type; it falls back to the vault password
const password = process.env.PAGE_PASSWORD || process.env.CASE_STUDY_PASSWORD || '';

const b64 = (buf) => Buffer.from(buf).toString('base64');

async function pageKey() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  return { salt, key };
}

async function encrypt({ salt, key }, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return { salt: b64(salt), iv: b64(iv), data: b64(data) };
}

// Encrypted file layout: 12-byte IV, then the AES-GCM ciphertext
async function encryptFile({ key }, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return Buffer.concat([Buffer.from(iv), Buffer.from(data)]);
}

const VIDEO_TYPES = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime' };
const IMAGE_TYPES = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.avif': 'image/avif' };

function gate(payload) {
  const attrs = payload
    ? `data-salt="${payload.salt}" data-iv="${payload.iv}" data-iter="${ITERATIONS}" data-payload="${payload.data}"`
    : 'data-unavailable';
  return `
<div class="pw-gate" ${attrs}>
  <form class="pw-form">
    <h1 class="H3">This case study is password protected</h1>
    <p class="b1">Enter the password to view it.</p>
    <div class="pw-row">
      <label class="pw-label" for="pw-input">Password</label>
      <input id="pw-input" class="b1" type="password" autocomplete="current-password" required />
      <button class="pw-button ds-btn ds-btn--big" type="submit">View case study</button>
    </div>
    <p class="pw-error b2" role="alert" hidden></p>
  </form>
</div>
<style>
  .pw-gate { display: flex; justify-content: center; align-items: center; flex: 1 0 auto; padding: 96px var(--page-x); }
  .pw-form { display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 480px; }
  .pw-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .pw-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  #pw-input { flex: 1 1 200px; min-height: 58px; padding: 0 16px; font-family: inherit; font-size: 16px; color: var(--black); border: 1px solid var(--divider); border-radius: 2px; }
  #pw-input:focus { outline: 2px solid var(--accent); outline-offset: 1px; border-color: var(--accent); }
  .pw-button[disabled] { opacity: 0.6; cursor: wait; }
  .pw-error { color: #c4141c; }
</style>
<script>
(() => {
  const gate = document.querySelector('.pw-gate');
  const form = gate.querySelector('form');
  const input = gate.querySelector('#pw-input');
  const button = gate.querySelector('button');
  const error = gate.querySelector('.pw-error');
  // One password for all protected case studies: unlocking one unlocks the rest for this browser tab
  const KEY = 'pw:case-studies';
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  const showError = (msg) => { error.textContent = msg; error.hidden = false; };

  async function unlock(pw) {
    const d = gate.dataset;
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: fromB64(d.salt), iterations: Number(d.iter), hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(d.iv) }, key, fromB64(d.payload));
    const html = new TextDecoder().decode(plain);
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const videos = [...tpl.content.querySelectorAll('[data-enc-src]')];
    gate.replaceWith(tpl.content);
    loadVideos(videos, key);
    try { sessionStorage.setItem(KEY, pw); } catch {}
    document.dispatchEvent(new Event('protected:unlocked'));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  // Encrypted videos: fetched and decrypted when they come close to the screen
  async function fetchEnc(url) {
    let res = await fetch(url);
    // In the preview the pages sit next to their assets, so try the path without its leading folder too
    if (!res.ok && url.startsWith('/')) res = await fetch(url.slice(url.indexOf('/case-studies/') + 1));
    if (!res.ok) throw new Error('missing ' + url);
    return new Uint8Array(await res.arrayBuffer());
  }
  async function decryptVideo(el, key) {
    const buf = await fetchEnc(el.dataset.encSrc);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12));
    const url = URL.createObjectURL(new Blob([plain], { type: el.dataset.encType || 'video/mp4' }));
    el.removeAttribute('data-enc-src');
    const video = el.tagName === 'VIDEO' ? el : el.closest('video');
    if (!video) return;
    // Give the file to the <video> itself: iOS Safari is more reliable that way than with <source>
    if (el !== video) el.remove();
    // iPhones only autoplay a video that is muted and inline, set as properties too
    if (video.hasAttribute('muted')) { video.muted = true; video.defaultMuted = true; }
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.src = url;
    video.load();
    if (video.hasAttribute('autoplay')) {
      // Low Power Mode and some browsers block autoplay: show the controls so it can be started by hand
      video.play().catch(() => { video.controls = true; });
    }
  }
  function loadVideos(els, key) {
    if (!els.length) return;
    const start = (el) => decryptVideo(el, key).catch((err) => console.warn('protected video:', err));
    if (!('IntersectionObserver' in window)) return els.forEach(start);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const v = e.target;
        (v.matches('[data-enc-src]') ? [v] : [...v.querySelectorAll('[data-enc-src]')]).forEach(start);
      }
    }, { rootMargin: '600px 0px' });
    const watched = new Set(els.map((el) => (el.tagName === 'SOURCE' ? el.closest('video') ?? el : el)));
    watched.forEach((el) => io.observe(el));
  }

  if ('unavailable' in gate.dataset) {
    input.disabled = true; button.disabled = true;
    showError('This case study is not available right now.');
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.hidden = true; button.disabled = true;
    try { await unlock(input.value); }
    catch { showError('That password is not correct.'); input.select(); }
    finally { button.disabled = false; }
  });

  let saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch {}
  if (saved) unlock(saved).catch(() => {});
  else input.focus();
})();
</script>`;
}

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : e.name.endsWith('.html') ? [p] : [];
  });
}

let count = 0;
const videoFiles = new Set();
const toDelete = new Set();
const protectedSlugs = new Set();
for (const file of htmlFiles(DIST)) {
  let html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf(START);
  if (a === -1) continue;
  const b = html.indexOf(END, a);
  if (b === -1) throw new Error(`Missing ${END} in ${file}`);
  const k = password ? await pageKey() : null;
  const tag = k ? Buffer.from(k.salt).toString('hex').slice(0, 8) : '';
  let secret = html.slice(a + START.length, b);
  // Videos: encrypt each file on its own and point the page at the encrypted copy
  const videoJobs = [];
  secret = secret.replace(/\ssrc="([^"]*\/case-studies\/[^"]+\.(mp4|m4v|webm|mov))"/gi, (m, url, ext) => {
    const rel = url.slice(url.indexOf('/case-studies/') + 1);
    const file = path.join(DIST, rel);
    if (!fs.existsSync(file) || !k) return m;
    toDelete.add(file);
    videoJobs.push({ file, out: `${file}.${tag}.enc` });
    const type = VIDEO_TYPES['.' + ext.toLowerCase()];
    return ` data-enc-src="${url}.${tag}.enc" data-enc-type="${type}"`;
  });
  for (const job of videoJobs) fs.writeFileSync(job.out, await encryptFile(k, fs.readFileSync(job.file)));
  videoJobs.forEach((j) => videoFiles.add(j.file));
  // Embed the protected images (and video posters) in the encrypted HTML, so they are not
  // published as plain files next to the page
  secret = secret.replace(/(?<![\w-])(src|poster)="([^"]*\/case-studies\/[^"]+)"/g, (m, attr, url) => {
    const rel = url.slice(url.indexOf('/case-studies/') + 1);
    const file = path.join(DIST, rel);
    const ext = path.extname(file).toLowerCase();
    if (!fs.existsSync(file) || VIDEO_TYPES[ext] || ext === '.enc') return m;
    toDelete.add(file);
    const type = IMAGE_TYPES[ext] ?? 'image/jpeg';
    return `${attr}="data:${type};base64,${fs.readFileSync(file).toString('base64')}"`;
  });
  const payload = k ? await encrypt(k, secret) : null;
  const m = path.relative(DIST, file).match(/^projects\/([^/]+)\/index\.html$/);
  if (m) protectedSlugs.add(m[1]);
  html = html.slice(0, a) + gate(payload) + html.slice(b + END.length);
  fs.writeFileSync(file, html);
  count++;
  console.log(`protect: ${path.relative(DIST, file)} ${payload ? 'encrypted' : 'content removed (no CASE_STUDY_PASSWORD set)'}`);
}
if (!count) console.log('protect: no protected pages found');

// Protected images now live only inside the encrypted pages
for (const file of toDelete) fs.rmSync(file);
// Any other file left in a protected case study's asset folder (e.g. an image the
// page no longer uses) would be published unencrypted: remove it too
let leftovers = 0;
for (const slug of protectedSlugs) {
  const dir = path.join(DIST, 'case-studies', slug);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isFile() && !p.endsWith('.enc')) {
      fs.rmSync(p);
      leftovers++;
    }
  }
}
if (leftovers) console.log(`protect: removed ${leftovers} unused files from protected case studies`);
if (fs.existsSync(path.join(DIST, 'case-studies'))) {
  for (const dir of fs.readdirSync(path.join(DIST, 'case-studies'))) {
    const p = path.join(DIST, 'case-studies', dir);
    if (fs.statSync(p).isDirectory() && fs.readdirSync(p).length === 0) fs.rmdirSync(p);
  }
}
const csDir = path.join(DIST, 'case-studies');
if (fs.existsSync(csDir) && fs.readdirSync(csDir).length === 0) fs.rmdirSync(csDir);
const images = toDelete.size - videoFiles.size;
if (images) console.log(`protect: embedded and removed ${images} protected images`);
if (videoFiles.size) console.log(`protect: encrypted ${videoFiles.size} protected videos`);
