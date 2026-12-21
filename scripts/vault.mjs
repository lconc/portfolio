// Keeps protected case studies encrypted in the repository.
//
//   node scripts/vault.mjs lock     encrypt the protected files into vault/
//   node scripts/vault.mjs unlock   restore the protected files from the vault
//
// The protected files (listed in PROTECTED) are git-ignored, so only the
// encrypted vault is ever committed. The password is read from the
// CASE_STUDY_PASSWORD environment variable.
//
// Every file is encrypted on its own (vault/files/<random id>), and an
// encrypted manifest (vault/manifest.enc) maps ids back to paths. A file that
// has not changed keeps its encrypted copy, so a lock only rewrites what
// changed: commits stay small and large files (videos) don't grow one blob
// past GitHub's 100 MB file limit.
//
// `unlock` is part of the build: on GitHub it uses the Actions secret.
// Without a password it skips, and the site is built without those pages.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { webcrypto as crypto, createHash, randomBytes } from 'node:crypto';

// Paths (relative to the repo root) that are stored only in encrypted form
const PROTECTED = ['src/case-studies', 'public/case-studies'];

const DIR = 'vault';
const FILES = path.join(DIR, 'files');
const MANIFEST = path.join(DIR, 'manifest.enc');
const LEGACY = path.join(DIR, 'case-studies.enc'); // older single-archive format
const MAGIC = Buffer.from('LCVAULT2');
const LEGACY_MAGIC = Buffer.from('LCVAULT1');
const ITERATIONS = 600000;
const MAX_FILE = 95 * 1024 * 1024; // GitHub refuses files over 100 MB
const password = process.env.CASE_STUDY_PASSWORD ?? '';

async function keyFor(salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

const seal = async (key, plain) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return Buffer.concat([iv, Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain))]);
};
const open = async (key, buf) =>
  Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12)));

function walk(p) {
  if (!fs.existsSync(p)) return [];
  if (fs.statSync(p).isFile()) return [p];
  return fs.readdirSync(p).sort().flatMap((n) => (n === '.DS_Store' ? [] : walk(path.join(p, n))));
}

// Reads the current manifest: { salt, key, entries: { path: { hash, id } } }
async function readManifest() {
  if (!fs.existsSync(MANIFEST)) return null;
  const buf = fs.readFileSync(MANIFEST);
  if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('vault: unknown manifest format');
  const salt = buf.subarray(MAGIC.length, MAGIC.length + 16);
  const key = await keyFor(salt);
  let json;
  try {
    json = await open(key, buf.subarray(MAGIC.length + 16));
  } catch {
    throw new Error('vault: wrong CASE_STUDY_PASSWORD');
  }
  return { salt, key, entries: JSON.parse(json.toString('utf8')) };
}

async function lock() {
  if (!password) throw new Error('Set CASE_STUDY_PASSWORD to lock the vault.');
  const missing = PROTECTED.filter((p) => !fs.existsSync(p));
  if (missing.length) throw new Error(`Nothing to lock, missing: ${missing.join(', ')}`);

  const old = await readManifest();
  const salt = old?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const key = old?.key ?? (await keyFor(salt));
  const before = old?.entries ?? {};
  const entries = {};
  let written = 0;
  fs.mkdirSync(FILES, { recursive: true });

  for (const file of PROTECTED.flatMap(walk)) {
    const plain = fs.readFileSync(file);
    if (plain.length > MAX_FILE) {
      throw new Error(`vault: ${file} is ${Math.round(plain.length / 1048576)} MB; GitHub allows at most 100 MB per file. Compress it first.`);
    }
    const hash = createHash('sha256').update(plain).digest('hex');
    const prev = before[file];
    if (prev && prev.hash === hash && fs.existsSync(path.join(FILES, prev.id))) {
      entries[file] = prev;
      continue;
    }
    const id = randomBytes(12).toString('hex');
    fs.writeFileSync(path.join(FILES, id), await seal(key, plain));
    entries[file] = { hash, id };
    written++;
  }

  // Drop encrypted copies of files that were changed or removed
  const keep = new Set(Object.values(entries).map((e) => e.id));
  let removed = 0;
  for (const id of fs.readdirSync(FILES)) {
    if (!keep.has(id)) {
      fs.rmSync(path.join(FILES, id));
      removed++;
    }
  }

  const same = JSON.stringify(entries) === JSON.stringify(before);
  if (!same || !old) {
    const sealed = await seal(key, Buffer.from(JSON.stringify(entries)));
    fs.writeFileSync(MANIFEST, Buffer.concat([MAGIC, Buffer.from(salt), sealed]));
  }
  if (fs.existsSync(LEGACY)) fs.rmSync(LEGACY);
  console.log(`vault: locked ${Object.keys(entries).length} files (${written} updated, ${removed} removed)`);
}

async function unlockLegacy() {
  const buf = fs.readFileSync(LEGACY);
  if (!buf.subarray(0, LEGACY_MAGIC.length).equals(LEGACY_MAGIC)) throw new Error('vault: unknown file format');
  let o = LEGACY_MAGIC.length;
  const salt = buf.subarray(o, (o += 16));
  const iv = buf.subarray(o, (o += 12));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let archive;
  try {
    archive = Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, buf.subarray(o)));
  } catch {
    throw new Error('vault: wrong CASE_STUDY_PASSWORD');
  }
  execFileSync('tar', ['-xzf', '-'], { input: archive, maxBuffer: 512 * 1024 * 1024 });
}

async function unlock() {
  if (!fs.existsSync(MANIFEST) && !fs.existsSync(LEGACY)) return console.log('vault: no vault file, skipping');
  // Never overwrite local working copies (they may hold unsaved edits)
  if (PROTECTED.every((p) => fs.existsSync(p))) return console.log('vault: protected files already present, skipping');
  if (!password) return console.log('vault: no CASE_STUDY_PASSWORD set, building without protected pages');
  if (!fs.existsSync(MANIFEST)) {
    await unlockLegacy();
    return console.log(`vault: unlocked ${PROTECTED.join(', ')}`);
  }
  const { key, entries } = await readManifest();
  for (const [file, { id }] of Object.entries(entries)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, await open(key, fs.readFileSync(path.join(FILES, id))));
  }
  console.log(`vault: unlocked ${Object.keys(entries).length} files`);
}

const cmd = process.argv[2];
if (cmd === 'lock') await lock();
else if (cmd === 'unlock') await unlock();
else {
  console.error('Usage: node scripts/vault.mjs lock|unlock');
  process.exit(1);
}
