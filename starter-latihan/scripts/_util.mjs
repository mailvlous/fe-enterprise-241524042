import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Jalankan tool lewat Node langsung (tanpa shell): aman untuk path berspasi dan di Windows.
const ENTRY = {
  vitest: path.join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'),
  tsc: path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
};

export function run(cmd, args, { env = {}, quiet = false } = {}) {
  const fullArgs = cmd === 'node' ? args : [ENTRY[cmd], ...args];
  const res = spawnSync(process.execPath, fullArgs, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: quiet ? 'pipe' : 'inherit',
    encoding: 'utf8',
  });
  return { ok: res.status === 0, output: `${res.stdout ?? ''}${res.stderr ?? ''}` };
}

export function listExercises(dir) {
  return fs
    .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .filter(d => d.isDirectory() && /^\d\d-/.test(d.name))
    .map(d => d.name)
    .sort();
}

export function findExercise(dir, nn) {
  const id = String(nn).padStart(2, '0');
  return listExercises(dir).find(name => name.startsWith(`${id}-`));
}

// ---- Penjaga file test: test adalah kriteria selesai, jadi tidak boleh diubah (kecuali latihan 11) ----
export const LOCK_FILE = path.join(ROOT, 'scripts', 'test-lock.json');
export const STARTER_LOCK_FILE = path.join(ROOT, 'scripts', 'starter-lock.json');
const isLockedTest = rel => /\.test\.(ts|tsx)$/.test(rel) && !rel.startsWith('11-');

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  });
}

const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex');

/** Sidik jari SEMUA file latihan (versi starter), untuk mendeteksi file yang diubah mahasiswa. */
export function hashAll(latihanDir) {
  const abs = path.join(ROOT, latihanDir);
  return Object.fromEntries(walk(abs).sort().map(rel => [rel, sha(path.join(abs, rel))]));
}

export function hashTests(latihanDir) {
  const abs = path.join(ROOT, latihanDir);
  return Object.fromEntries(walk(abs).filter(isLockedTest).sort().map(rel => [rel, sha(path.join(abs, rel))]));
}

/** Kembalikan daftar file test milik latihan `name` yang berbeda dari aslinya. */
export function changedTests(latihanDir, name) {
  if (!fs.existsSync(LOCK_FILE)) return [];
  const lock = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
  const abs = path.join(ROOT, latihanDir);
  return Object.entries(lock)
    .filter(([rel]) => rel.startsWith(`${name}/`))
    .filter(([rel, hash]) => !fs.existsSync(path.join(abs, rel)) || sha(path.join(abs, rel)) !== hash)
    .map(([rel]) => rel);
}
