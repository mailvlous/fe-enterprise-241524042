#!/usr/bin/env node
// Untuk pengajar (npm run verifikasi [-- 03 07]): memastikan setiap latihan GAGAL di starter dan LULUS setelah solusi diterapkan.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, listExercises, run } from './_util.mjs';

const VER = path.join(ROOT, '.verifikasi');
fs.rmSync(VER, { recursive: true, force: true });
fs.mkdirSync(VER);
fs.cpSync(path.join(ROOT, 'latihan'), path.join(VER, 'latihan'), { recursive: true });
// Solusi ada di repo private terpisah, di-clone ke starter-latihan/solusi. Hanya folder NN-nama yang disalin.
const SOL = path.join(ROOT, 'solusi');
if (!fs.existsSync(SOL)) {
  console.error('Folder solusi/ tidak ditemukan. Clone repo solusi (khusus pengajar) ke starter-latihan/solusi, lalu ulangi.');
  process.exit(2);
}
for (const name of listExercises('solusi')) {
  fs.cpSync(path.join(SOL, name), path.join(VER, 'latihan', name), { recursive: true }); // timpa dengan solusi
}
fs.cpSync(path.join(ROOT, 'src'), path.join(VER, 'src'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'tsconfig.json'), path.join(VER, 'tsconfig.json'));

const only = process.argv.slice(2).map(a => a.padStart(2, '0'));
const errors = [];
for (const name of listExercises('latihan').filter(n => only.length === 0 || only.includes(n.slice(0, 2)))) {
  const nn = name.slice(0, 2);
  const starter = run('node', ['scripts/latihan.mjs', nn, '--quiet']);
  const solved = run('node', ['scripts/latihan.mjs', nn, '--quiet', '--bonus', '--dir', '.verifikasi/latihan']);
  const line = `${nn} ${name.slice(3).padEnd(22)} starter: ${starter.ok ? 'LULUS ⚠️' : 'gagal ✓'}   solusi: ${solved.ok ? 'lulus ✓' : 'GAGAL ⚠️'}`;
  console.log(line);
  if (starter.ok) errors.push(`${name}: starter sudah lulus (test tidak membuktikan bug)`);
  if (!solved.ok) {
    errors.push(`${name}: solusi tidak lulus`);
    const detail = run('node', ['scripts/latihan.mjs', nn, '--bonus', '--dir', '.verifikasi/latihan'], { quiet: true });
    console.log(detail.output.split('\n').slice(-40).join('\n'));
  }
}
if (errors.length) {
  console.log('\nMasalah:\n' + errors.map(e => ` - ${e}`).join('\n'));
  process.exit(1);
}
console.log('\nSemua latihan terverifikasi.');
