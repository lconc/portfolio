// Keeps protected case studies encrypted in the repository.
//
//   node scripts/vault.mjs lock     encrypt the protected files into vault/case-studies.enc
//   node scripts/vault.mjs unlock   restore the protected files from the vault
//
// The protected files (listed in PROTECTED) are git-ignored, so only the
// encrypted vault is ever committed. The password is read from the
// CASE_STUDY_PASSWORD environment variable.
//
// `unlock` is part of the build: on GitHub it uses the Actions secret.
// Without a password it skips, and the site is built without those pages.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { webcrypto as crypto } from 'node:crypto';

// Paths (relative to the repo root) that are stored only in encrypted form
const PROTECTED = ['src/case-studies', 'public/case-studies'];

const VAULT = 'vault/case-studies.enc';
const MAGIC = Buffer.from('LCVAULT1');
const ITERATIONS = 600000;
const password = process.env.CASE_STUDY_PASSWORD ?? '';

async function keyFor(salt, usage) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  );
}

async function lock() {
  if (!password) throw new Error('Set CASE_STUDY_PASSWORD to lock the vault.');
  const missing = PROTECTED.filter((p) => !fs.existsSync(p));
  if (missing.length) throw new Error(`Nothing to lock, missing: ${missing.join(', ')}`);
  const archive = execFileSync('tar', ['-czf', '-', '--sort=name', '--mtime=@0', '--owner=0', '--group=0', ...PROTECTED], {
    maxBuffer: 512 * 1024 * 1024,
  });
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(salt, 'encrypt'), archive);
  fs.mkdirSync(path.dirname(VAULT), { recursive: true });
  fs.writeFileSync(VAULT, Buffer.concat([MAGIC, salt, iv, Buffer.from(data)]));
  console.log(`vault: locked ${PROTECTED.length} paths into ${VAULT} (${Math.round(fs.statSync(VAULT).size / 1024)} KB)`);
}

async function unlock() {
  if (!fs.existsSync(VAULT)) return console.log('vault: no vault file, skipping');
  // Never overwrite local working copies (they may hold unsaved edits)
  if (PROTECTED.every((p) => fs.existsSync(p))) return console.log('vault: protected files already present, skipping');
  if (!password) return console.log('vault: no CASE_STUDY_PASSWORD set, building without protected pages');
  const buf = fs.readFileSync(VAULT);
  if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('vault: unknown file format');
  let o = MAGIC.length;
  const salt = buf.subarray(o, (o += 16));
  const iv = buf.subarray(o, (o += 12));
  let archive;
  try {
    archive = Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await keyFor(salt, 'decrypt'), buf.subarray(o)));
  } catch {
    throw new Error('vault: wrong CASE_STUDY_PASSWORD');
  }
  execFileSync('tar', ['-xzf', '-'], { input: archive, maxBuffer: 512 * 1024 * 1024 });
  console.log(`vault: unlocked ${PROTECTED.join(', ')}`);
}

const cmd = process.argv[2];
if (cmd === 'lock') await lock();
else if (cmd === 'unlock') await unlock();
else {
  console.error('Usage: node scripts/vault.mjs lock|unlock');
  process.exit(1);
}
