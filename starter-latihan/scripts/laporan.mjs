#!/usr/bin/env node
// Membuat satu file laporan untuk dikumpulkan: npm run laporan -- "Nama NIM"
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, STARTER_LOCK_FILE, hashAll, listExercises, run } from './_util.mjs';

const identitas = process.argv.slice(2).join(' ').trim();
if (!identitas) {
  console.error('Pemakaian: npm run laporan -- "Nama NIM"   contoh: npm run laporan -- "Budi Santoso 2201234567"');
  process.exit(2);
}

console.log('Memeriksa semua latihan (bisa 1–2 menit)…');
const rows = listExercises('latihan').map(name => {
  const ok = run('node', ['scripts/latihan.mjs', name.slice(0, 2), '--quiet']).ok;
  process.stdout.write(ok ? '✅' : '·');
  return { name, ok };
});
console.log();

// File yang berbeda dari versi starter (diubah atau ditambah mahasiswa)
const starter = fs.existsSync(STARTER_LOCK_FILE) ? JSON.parse(fs.readFileSync(STARTER_LOCK_FILE, 'utf8')) : {};
const now = hashAll('latihan');
const changed = Object.keys(now).filter(rel => starter[rel] !== now[rel] && !rel.startsWith('11-menulis-test/mutants/'));

const lang = rel => ({ ts: 'ts', tsx: 'tsx', css: 'css', json: 'json', md: 'md' })[rel.split('.').pop() ?? ''] ?? '';
const refleksiPath = path.join(ROOT, 'REFLEKSI.md');
const refleksi = fs.existsSync(refleksiPath) ? fs.readFileSync(refleksiPath, 'utf8').replace(/^# .*\n/, '').replace(/^## /gm, '### ') : '(REFLEKSI.md tidak ditemukan)';
const done = rows.filter(r => r.ok).length;

const out = [
  `# Laporan Latihan — ${identitas}`,
  '',
  `Dibuat: ${new Date().toLocaleString('id-ID')} · Node ${process.version} · **${done}/${rows.length} latihan lulus**`,
  '',
  '## Status',
  '',
  '| # | Latihan | Status |',
  '|---|---|---|',
  ...rows.map(r => `| ${r.name.slice(0, 2)} | ${r.name.slice(3)} | ${r.ok ? '✅ lulus' : '❌ belum'} |`),
  '',
  '## Refleksi',
  refleksi.trim(),
  '',
  `## File yang diubah (${changed.length})`,
  '',
  ...(changed.length === 0
    ? ['Belum ada file yang diubah.']
    : changed.flatMap(rel => ['', `### latihan/${rel}`, '', '```' + lang(rel), fs.readFileSync(path.join(ROOT, 'latihan', rel), 'utf8').trimEnd(), '```'])),
  '',
].join('\n');

const slug = identitas.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const file = `LAPORAN-${slug}.md`;
fs.writeFileSync(path.join(ROOT, file), out);
console.log(`\n${done}/${rows.length} latihan lulus. Laporan tersimpan di starter-latihan/${file}.\nKumpulkan: git add -A && git commit -m "Laporan latihan" && git push`);
