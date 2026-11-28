// Post-build step: encrypts the content of password-protected pages.
//
// Pages mark their protected part with <!--protected:start--> … <!--protected:end-->.
// That HTML is encrypted (AES-GCM, key from PBKDF2-SHA256) and replaced with a
// password form; the browser decrypts it when the right password is entered.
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
const password = process.env.CASE_STUDY_PASSWORD ?? '';

const b64 = (buf) => Buffer.from(buf).toString('base64');

async function encrypt(plaintext) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return { salt: b64(salt), iv: b64(iv), data: b64(data) };
}

function gate(payload) {
  const attrs = payload
    ? `data-salt="${payload.salt}" data-iv="${payload.iv}" data-iter="${ITERATIONS}" data-payload="${payload.data}"`
    : 'data-unavailable';
  return `
<div class="pw-gate" ${attrs}>
  <form class="pw-form">
    <h1 class="t-headline-3">This case study is password protected</h1>
    <p class="t-body-1">Enter the password to view it.</p>
    <div class="pw-row">
      <label class="pw-label" for="pw-input">Password</label>
      <input id="pw-input" class="t-body-1" type="password" autocomplete="current-password" required />
      <button class="pw-button t-body-1" type="submit">View case study</button>
    </div>
    <p class="pw-error t-body-2" role="alert" hidden></p>
  </form>
</div>
<style>
  .pw-gate { display: flex; justify-content: center; align-items: center; flex: 1 0 auto; padding: 96px var(--page-x); }
  .pw-form { display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 480px; }
  .pw-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .pw-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  #pw-input { flex: 1 1 200px; min-height: 48px; padding: 0 16px; font-family: inherit; font-size: 16px; color: var(--black); border: 1px solid var(--divider); border-radius: 2px; }
  #pw-input:focus { outline: 2px solid var(--accent); outline-offset: 1px; border-color: var(--accent); }
  .pw-button { min-height: 48px; padding: 0 20px; font-family: inherit; color: var(--white); background: var(--accent); border: 1px solid var(--accent); border-radius: 2px; cursor: pointer; }
  .pw-button:hover { color: var(--accent); background: transparent; }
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
  const KEY = 'pw:' + location.pathname;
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
    gate.replaceWith(tpl.content);
    try { sessionStorage.setItem(KEY, pw); } catch {}
    document.dispatchEvent(new Event('protected:unlocked'));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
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
const toDelete = new Set();
for (const file of htmlFiles(DIST)) {
  let html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf(START);
  if (a === -1) continue;
  const b = html.indexOf(END, a);
  if (b === -1) throw new Error(`Missing ${END} in ${file}`);
  // Embed the protected images in the encrypted HTML, so they are not
  // published as plain files next to the page
  const secret = html.slice(a + START.length, b).replace(/src="([^"]*\/case-studies\/[^"]+)"/g, (m, url) => {
    const rel = url.slice(url.indexOf('/case-studies/') + 1);
    const file = path.join(DIST, rel);
    if (!fs.existsSync(file)) return m;
    toDelete.add(file);
    const type = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' }[path.extname(file)] ?? 'image/jpeg';
    return `src="data:${type};base64,${fs.readFileSync(file).toString('base64')}"`;
  });
  const payload = password ? await encrypt(secret) : null;
  html = html.slice(0, a) + gate(payload) + html.slice(b + END.length);
  fs.writeFileSync(file, html);
  count++;
  console.log(`protect: ${path.relative(DIST, file)} ${payload ? 'encrypted' : 'content removed (no CASE_STUDY_PASSWORD set)'}`);
}
if (!count) console.log('protect: no protected pages found');

// Protected images now live only inside the encrypted pages
for (const file of toDelete) fs.rmSync(file);
if (fs.existsSync(path.join(DIST, 'case-studies'))) {
  for (const dir of fs.readdirSync(path.join(DIST, 'case-studies'))) {
    const p = path.join(DIST, 'case-studies', dir);
    if (fs.statSync(p).isDirectory() && fs.readdirSync(p).length === 0) fs.rmdirSync(p);
  }
}
const csDir = path.join(DIST, 'case-studies');
if (fs.existsSync(csDir) && fs.readdirSync(csDir).length === 0) fs.rmdirSync(csDir);
if (toDelete.size) console.log(`protect: embedded and removed ${toDelete.size} protected images`);
