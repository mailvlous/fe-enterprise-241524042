#!/usr/bin/env node
// Rekap status semua latihan: npm run cek
import { listExercises, run } from './_util.mjs';

console.log('Memeriksa semua latihan (bisa 1–2 menit)…\n');
const rows = [];
for (const name of listExercises('latihan')) {
  const nn = name.slice(0, 2);
  const res = run('node', ['scripts/latihan.mjs', nn, '--quiet']);
  rows.push({ nn, name: name.slice(3), ok: res.ok });
  process.stdout.write(res.ok ? '✅' : '·');
}
console.log('\n');
for (const r of rows) {
  const note = r.nn === '02' ? '  (+ checklist manual)' : '';
  console.log(`${r.ok ? '✅' : '❌'}  ${r.nn}  ${r.name}${note}`);
}
const done = rows.filter(r => r.ok).length;
console.log(`\n${done}/${rows.length} latihan lulus.`);
