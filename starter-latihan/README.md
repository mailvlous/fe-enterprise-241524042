# Starter Latihan — Front End Enterprise yang Andal

12 latihan "rusak → perbaiki" untuk modul *Front End Enterprise yang Andal*, total **±6 jam**.
Setiap latihan dimulai dari kode yang sudah rusak di domain klaim asuransi, jadi kamu tidak perlu menyiapkan
proyek, backend, atau data. Kamu juga bisa memeriksa sendiri apakah latihanmu sudah benar.

## Persiapan (sekali saja, ±3 menit)
Butuh **Node.js 20 atau lebih baru** (`node -v`).
```bash
npm install
npm run cek        # semua latihan masih ❌, itu normal
```

## Cara mengerjakan setiap latihan
1. Buka `latihan/NN-nama/README.md`.
2. **Tebak dulu**: tulis dugaanmu sebelum menjalankan apa pun. Bagian ini yang membangun pemahaman.
3. Jalankan test dalam mode watch dan perbaiki kodenya:
   ```bash
   npm run latihan -- 03 --watch     # test berjalan ulang setiap kamu menyimpan file
   npm run latihan -- 03             # pemeriksaan akhir: ✅ LULUS / ❌ BELUM LULUS
   ```
4. Macet lebih dari 5 menit? Buka **Petunjuk 1**, lalu **Petunjuk 2**. Solusi dibagikan pengajar setelah sesi; bandingkan dengan jawabanmu setelah lulus.
5. Tulis tebakan awal dan **Refleksi** (1–2 kalimat) di [`REFLEKSI.md`](REFLEKSI.md). Pertanyaannya sama dengan *Cek Pemahaman* di akhir modul.

Aturan main: **jangan ubah file test** (`*.test.ts(x)`), kecuali di latihan 11 yang memang memintamu menulis test.
Runner mendeteksi file test yang diubah dan menandai latihannya ❌.

## Cara melaporkan

### Sekali di awal: siapkan repo tugasmu
1. Di GitHub, buat repo **private** baru bernama **`fe-enterprise-<NIM>`** (contoh `fe-enterprise-2201234567`).
   Biarkan kosong (tanpa README). Nama harus persis dengan format ini supaya undanganmu diterima.
2. Di folder hasil clone (folder `ReliableFrontEndforEnterpriseApps`), arahkan git ke repo tugasmu:
   ```bash
   git remote rename origin upstream
   git remote add origin https://github.com/<username-kamu>/fe-enterprise-<NIM>.git
   git push -u origin main
   ```
3. Di repo tugasmu: **Settings → Collaborators → Add people → `joelianmin`**.

### Setiap kali mengumpulkan
1. Isi [`REFLEKSI.md`](REFLEKSI.md).
2. Buat laporan lalu push (dari folder `starter-latihan`):
   ```bash
   npm run laporan -- "Budi Santoso 2201234567"
   git add -A
   git commit -m "Laporan latihan"
   git push
   ```

Laporan (`LAPORAN-<nama>.md`) berisi status setiap latihan (✅/❌, dicek ulang saat perintah dijalankan), isi
`REFLEKSI.md`, dan daftar file yang kamu ubah. Pengajar juga menjalankan ulang test langsung dari repomu.
Latihan yang belum selesai tetap boleh dikumpulkan.

## Perintah
| Perintah | Kegunaan |
|---|---|
| `npm run latihan -- NN` | Periksa satu latihan (contoh `npm run latihan -- 7`) |
| `npm run latihan -- NN --watch` | Mode watch selama mengerjakan |
| `npm run latihan -- 08 --bonus` | Ikut menjalankan test bonus latihan 08 |
| `npm run cek` | Rekap status semua latihan |
| `npm run laporan -- "Nama NIM"` | Buat file laporan untuk dikumpulkan |
| `npm run dev` | Buka aplikasi di browser (latihan 01, 02, 06, 07). API dipalsukan dengan MSW |

## Jadwal 6 jam
| Blok | Latihan | Waktu |
|---|---|---|
| 1. Fondasi | 01 Aksesibilitas & form · 02 Klinik CSS · 03 TS strict + Zod · 04 Klinik bug JS/React | 145 menit |
| *istirahat* | | |
| 2. Data & alur | 05 Filter di URL · 06 Race condition · 07 Mutasi aman · 08 Invalidation · 09 `allowedActions` | 135 menit |
| *istirahat* | | |
| 3. Kualitas | 10 Error boundary · 11 Menulis test · 12 Uang & tanggal | 75 menit |

Setiap latihan berdiri sendiri. Kalau macet di satu latihan, kamu tetap bisa lanjut ke latihan berikutnya.

## Struktur
```
latihan/NN-nama/   README + kode rusak + test (kriteria selesai)
src/               kode bersama: tipe domain, API client, server palsu (MSW), helper test
```

## Untuk pengajar
Solusi ada di repo private terpisah (*ReliableFrontEndforEnterpriseAppsSolution*). Clone ke `starter-latihan/solusi`
(folder itu di-ignore git), lalu `npm run verifikasi` memastikan setiap latihan **gagal** di starter dan **lulus** setelah solusi diterapkan
(memakai salinan sementara di `.verifikasi/`). Bisa dibatasi ke latihan tertentu: `npm run verifikasi -- 03 07`.

Sidik jari file test disimpan di `scripts/test-lock.json`. Jika kamu sengaja mengubah test, jalankan `npm run kunci-test`.
Untuk menilai, jalankan `npm run cek` di folder mahasiswa: test yang diubah otomatis membuat latihan itu ❌.
