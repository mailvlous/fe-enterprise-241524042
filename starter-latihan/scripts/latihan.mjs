#!/usr/bin/env node
// Pemakaian: npm run latihan -- 03 [--watch] [--bonus]
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, changedTests, findExercise, run } from './_util.mjs';

const args = process.argv.slice(2);
const nn = args.find(a => /^\d{1,2}$/.test(a));
const watch = args.includes('--watch');
const bonus = args.includes('--bonus');
const quiet = args.includes('--quiet');
const dirIdx = args.indexOf('--dir');
const dir = dirIdx >= 0 ? args[dirIdx + 1] : 'latihan';

if (!nn) {
  console.error('Pemakaian: npm run latihan -- <nomor> [--watch] [--bonus]   contoh: npm run latihan -- 03');
  process.exit(2);
}
const name = findExercise(dir, nn);
if (!name) {
  console.error(`Latihan ${nn} tidak ditemukan di ${dir}/`);
  process.exit(2);
}
const folder = path.join(dir, name);
const env = { LATIHAN_DIR: dir, ...(bonus ? { INCLUDE_BONUS: '1' } : {}) };
const log = (...m) => { if (!quiet) console.log(...m); };
const problems = [];

// 0) File test adalah kriteria selesai: tidak boleh diubah (kecuali latihan 11)
const tampered = changedTests(dir, name);
if (tampered.length) {
  problems.push(`File test diubah: ${tampered.join(', ')}. Kembalikan ke versi asli (salin ulang dari paket latihan).`);
}

// 1) Pemeriksaan tipe (hanya latihan yang punya tsconfig.json sendiri)
if (fs.existsSync(path.join(ROOT, folder, 'tsconfig.json'))) {
  log(`\n▶ Memeriksa tipe (tsc) untuk ${name}…`);
  const tsc = run('tsc', ['-p', path.join(folder, 'tsconfig.json')], { quiet });
  if (!tsc.ok) problems.push('Masih ada error TypeScript (tsc)');
}

// 2) Test
if (watch) {
  run('vitest', ['--dir', folder], { env });
  process.exit(0);
}

if (name.startsWith('11-')) {
  // Mode mutasi: test kamu harus lulus pada komponen yang benar dan GAGAL pada setiap mutant.
  const report = path.join(ROOT, 'node_modules', '.cache', 'latihan11.json');
  fs.mkdirSync(path.dirname(report), { recursive: true });
  log('\n▶ Menjalankan test kamu pada DeclineDialog yang BENAR…');
  const good = run('vitest', ['run', '--dir', folder, '--reporter=default', '--reporter=json', `--outputFile.json=${report}`], { env, quiet });
  let passed = 0;
  try { passed = JSON.parse(fs.readFileSync(report, 'utf8')).numPassedTests ?? 0; } catch { /* tidak ada laporan */ }
  if (!good.ok) problems.push('Test kamu gagal pada komponen yang benar (test-nya yang keliru)');
  if (passed < 4) problems.push(`Baru ${passed} test yang lulus; minimal 4`);
  const mutants = fs.readdirSync(path.join(ROOT, folder, 'mutants')).filter(f => f.endsWith('.tsx')).sort();
  for (const m of mutants) {
    const mName = m.replace(/\.tsx$/, '');
    const res = run('vitest', ['run', '--dir', folder], { env: { ...env, TARGET_11: `mutants/${mName}` }, quiet: true });
    if (res.ok) problems.push(`Mutant "${mName}" lolos: tidak ada test yang menangkapnya`);
    if (!quiet) console.log(`   Mutant ${mName.padEnd(22)} ${res.ok ? 'LOLOS ❌' : 'tertangkap ✅'}`);
  }
} else {
  log(`\n▶ Menjalankan test ${name}…`);
  const res = run('vitest', ['run', '--dir', folder], { env, quiet });
  if (!res.ok) problems.push('Masih ada test yang gagal');
}

if (problems.length === 0) {
  log(`\n✅ Latihan ${name.slice(0, 2)} LULUS. Jangan lupa isi REFLEKSI.md.`);
  if (name.startsWith('02-')) log('   Selesaikan juga checklist manual di README (dicek di browser).');
  process.exit(0);
}
log(`\n❌ Latihan ${name.slice(0, 2)} BELUM LULUS:`);
for (const p of problems) log(`   - ${p}`);
process.exit(1);
