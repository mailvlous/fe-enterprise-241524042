# Front End Enterprise yang Andal

Modul dan latihan front end untuk aplikasi enterprise: HTML & aksesibilitas, CSS, TypeScript, React, data, dan testing.
Domain contoh yang dipakai adalah klaim asuransi. Fokusnya **cara berpikir** yang membuat UI tetap benar saat jaringan lambat,
data berubah, dan user melakukan hal yang tak terduga.

## Isi repo

| | Isi |
|---|---|
| 📘 [Modul: Front End Enterprise yang Andal](Reliable_FrontEnd_Enterprise.md) | Materi 18 bagian, masing-masing dengan contoh *before/after* dan Cek Pemahaman |
| 🗓️ [Latihan 6 Jam](LATIHAN-6-JAM.md) | Daftar 12 latihan, waktu, bagian modul, dan checklist keamanan |
| 🛠️ [Starter latihan](starter-latihan/README.md) | Proyek siap pakai: kode rusak, test sebagai kriteria selesai, petunjuk |

## Mulai

Butuh **Node.js 20+**.

```bash
git clone https://github.com/joelianmin/ReliableFrontEndforEnterpriseApps.git
cd ReliableFrontEndforEnterpriseApps/starter-latihan
npm install
npm run latihan -- 1 --watch
```

Baca dulu [cara mengerjakan latihan](starter-latihan/README.md#cara-mengerjakan-setiap-latihan) dan
[cara melaporkan](starter-latihan/README.md#cara-melaporkan): kerjakan di repo private milikmu bernama
`fe-enterprise-<NIM>`, undang `joelianmin` sebagai collaborator, lalu push hasil `npm run laporan -- "Nama NIM"`.

## Daftar latihan

| # | Latihan | Menit | Bagian modul |
|---|---|---|---|
| 01 | [Dialog Decline tanpa mouse](starter-latihan/latihan/01-aksesibilitas-form/README.md) | 35 | 1 HTML & aksesibilitas |
| 02 | [Klinik CSS](starter-latihan/latihan/02-klinik-css/README.md) | 30 | 2 CSS |
| 03 | [TypeScript strict + Zod](starter-latihan/latihan/03-ts-zod/README.md) | 45 | 3 JavaScript & TypeScript |
| 04 | [Klinik bug JS/React](starter-latihan/latihan/04-klinik-bug/README.md) | 35 | 3–6 JS, async, closure, rendering |
| 05 | [Filter Claims Register ke URL](starter-latihan/latihan/05-filter-url/README.md) | 20 | 8 Penempatan state |
| 06 | [Race condition pencarian polis](starter-latihan/latihan/06-race-pencarian/README.md) | 30 | 10 Race condition |
| 07 | [Mutasi aman](starter-latihan/latihan/07-mutasi-aman/README.md) | 40 | 11 Mutasi aman |
| 08 | [Query key & invalidation](starter-latihan/latihan/08-invalidate/README.md) | 25 | 9 Server state |
| 09 | [Action bar dari `allowedActions`](starter-latihan/latihan/09-allowed-actions/README.md) | 20 | 13 Workflow |
| 10 | [Empat state + error boundary](starter-latihan/latihan/10-reliabilitas/README.md) | 25 | 15 Reliabilitas |
| 11 | [Menulis test dialog Decline](starter-latihan/latihan/11-menulis-test/README.md) | 35 | 18 Testing |
| 12 | [Uang, ID, dan tanggal](starter-latihan/latihan/12-uang-tanggal/README.md) | 15 | 17 Angka & tanggal |

## Teknologi

React 18 · TypeScript · Vite · TanStack Query · Zod · React Router · MSW (API palsu) · Vitest + Testing Library
