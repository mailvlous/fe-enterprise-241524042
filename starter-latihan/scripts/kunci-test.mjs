#!/usr/bin/env node
// Untuk pengajar: catat sidik jari (SHA-256) file latihan versi starter.
// - test-lock.json: file test (kecuali latihan 11) yang tidak boleh diubah mahasiswa
// - starter-lock.json: semua file, untuk menampilkan file yang diubah di laporan
// Jalankan ulang setiap kali kamu sengaja mengubah isi latihan: npm run kunci-test
import fs from 'node:fs';
import { LOCK_FILE, STARTER_LOCK_FILE, hashAll, hashTests } from './_util.mjs';

const tests = hashTests('latihan');
fs.writeFileSync(LOCK_FILE, JSON.stringify(tests, null, 2) + '\n');
const all = hashAll('latihan');
fs.writeFileSync(STARTER_LOCK_FILE, JSON.stringify(all, null, 2) + '\n');
console.log(`${Object.keys(tests).length} file test dikunci; ${Object.keys(all).length} file starter dicatat.`);
