# Refleksi latihan

Isi bagian setiap latihan yang kamu kerjakan, cukup 1–2 kalimat per poin. File ini otomatis ikut masuk ke laporan
(`npm run laporan`). Pertanyaan lengkapnya ada di bagian *Refleksi* README setiap latihan.

## 01 Dialog Decline tanpa mouse
- Tebakan awal: Tab pertama akan berhenti di `<select>` (tombol "Decline" hanya `<div onClick>`, jadi tidak bisa difokus), Enter di kolom Catatan tidak melakukan apa pun karena tidak ada `<form>`, dan Esc tidak menutup apa pun. Fokus juga tidak kembali ke tombol pembuka setelah dialog ditutup.
- Skor Lighthouse sebelum / sesudah: belum diukur di lingkungan ini (tidak ada Chrome/Lighthouse); yang dipakai sebagai bukti adalah 5 test aksesibilitas.
- Refleksi: Tiga perilaku yang hilang dari `<div onClick>` adalah bisa difokus dengan Tab, bisa diaktifkan dengan Enter/Spasi, dan punya peran/status yang dibacakan screen reader. Tombol "Batal" sempat menyubmit karena di dalam `<form>` tombol tanpa `type` default-nya `submit`, jadi perbaikannya `type="button"`.

## 02 Klinik CSS
- Tebakan awal: (A) elipsis gagal karena item flex punya `min-width: auto` sehingga `.cf-meta` melebar mengikuti teks dan `1fr` di Grid sama dengan `minmax(auto, 1fr)`; (B) `z-index: 99999` kalah karena `.card` punya `overflow: hidden` + `transform` yang membuat stacking context baru sekaligus memotong isinya; (C) `position: sticky` mati karena `.register` bukan scroll container sungguhan (`overflow: hidden`).
- Refleksi: Elipsis butuh wadah yang benar-benar dibatasi (`min-width: 0` pada item flex dan `minmax(0, 1fr)`), bukan properti pada teksnya. `z-index` hanya berlaku di dalam stacking context yang sama; portal ke `document.body` menghilangkan batas potong kartu, jadi `position: fixed` + `--z-dropdown` cukup.
- Catatan checklist manual: perbaikan A/B/C sudah diterapkan di CSS dan `Dropdown` (portal), tetapi verifikasi visual di 1280 px/768 px tetap perlu dibuka di browser.

## 03 TypeScript strict + Zod
- Tebakan awal: salah ketik `settlemntAmount` tidak akan memicu error di TypeScript sama sekali, karena `http.get<any>` + `as ClaimDetail` mematikan pemeriksaan; error baru muncul saat runtime ketika `formatSettlement` memanggil `.replace` pada `undefined`.
- Refleksi: `as ClaimDetail` hanya janji tipe, bukan pemeriksaan; `null` dari backend tetap lolos ke runtime karena TypeScript tidak melihat data jaringan. `any` mematikan compiler dan memaksa pembaca menebak bentuk data, sedangkan `unknown` memaksa kita memvalidasi (Zod) sebelum memakai apa pun.

## 04 Klinik bug JS/React
- Tebakan awal: A `0 && <X/>` dirender React sebagai teks "0"; B `sort` memutasi array props; C `forEach(async …)` tidak ditunggu; D closure `status` di `setInterval` selalu "RUNNING" awal dan tidak ada cleanup; E `key={index}` membuat input berpindah pemilik setelah item dihapus.
- Refleksi (A–E, satu kalimat per bug):
  - A: `count && …` merender angka `0`; perbaikan `count > 0`.
  - B: `Array.prototype.sort` mengurutkan array di tempat; perbaikan salin dulu (`[...claims]`).
  - C: `forEach` tidak menunggu callback async sehingga `return` jalan lebih dulu; perbaikan `Promise.allSettled`.
  - D: callback interval melihat `status` dari render pertama dan tidak pernah dibersihkan; perbaikan berhenti dari hasil `getStatus` + cleanup `clearInterval`.
  - E: `key={index}` membuat React menganggap item ke-2 "sama" setelah item pertama hilang; perbaikan `key={doc.id}`.

## 05 Filter ke URL
- Tebakan awal: Filter hilang saat refresh/halaman ditutup, saat menekan Back dari halaman detail klaim, dan tidak bisa dibagikan sebagai link ke rekan.
- Refleksi: `useState` hidup hanya selama komponen ter-mount, jadi navigasi dan refresh menghapusnya; URL adalah state yang dimiliki browser sehingga bisa di-bookmark, di-share, dan ikut history. Nilai dari URL tetap divalidasi terhadap `CLAIM_STATUSES` karena bisa diketik siapa saja.

## 06 Race condition pencarian polis
- Tebakan awal: request "a" (lambat) dikirim lebih dulu, lalu request "ab" (cepat) selesai lebih dulu; ketika jawaban "a" datang belakangan ia menimpa `results` padahal kotak berisi "ab".
- Refleksi: Hasil bisa tidak sesuai karena dua request berjalan paralel tanpa urutan jaminan; dua perbaikannya adalah debounce (satu request per jeda ketik) dan membatalkan/mengabaikan request yang sudah tidak relevan lewat `AbortController`. Debounce saja tidak cukup, seperti terbukti di test kedua.

## 07 Mutasi aman
- Tebakan awal: karena `crypto.randomUUID()` dipanggil di dalam `mutationFn`, setiap retry memakai key baru sehingga backend menganggapnya keputusan baru dan bisa terjadi pembayaran/keputusan ganda.
- Refleksi: Menonaktifkan tombol hanya melindungi satu tab; retry, klik dari tab lain, dan request yang sudah terkirim tetap bisa terjadi, jadi keputusan harus idempoten di server (`Idempotency-Key` yang sama per niat) dan dilindungi `If-Match` untuk konflik versi.

## 08 Query key & invalidation
- Tebakan awal: `register({status:'DECLINED'})` dan `register({status:'PENDING_AUTHORITY'})` berbagi key yang sama sehingga cache menganggap keduanya data identik; setelah decline, yang berubah adalah detail klaim, register, dan My Work.
- Refleksi: `onSuccess` hanya memperbarui detail, padahal My Work dan register juga berubah; key harus memuat semua parameter (`filter`) dan invalidasi dilakukan pada prefix `['claims']` plus `['my-work']`. Bonus `miniCache` menegaskan kenapa TanStack Query ada: deduplikasi, `staleTime`, prefix per elemen, dan pembatalan saat pemakai terakhir pergi.

## 09 Action bar dari allowedActions
- Tebakan awal: front end tidak akan tahu sampai ada laporan user (atau sampai tombol yang tidak ada di kontrak dipanggil), karena aturan workflow disalin manual dan tidak ada penghubung ke `contract.ts`.
- Refleksi: Admin menaikkan limit Supervisor tanpa mengubah front end karena keputusan "boleh/tidak" dihitung server dan front end hanya merender `allowedActions`. `Record<ClaimAction, …>` membuat compiler menolak build jika ada aksi baru dari kontrak yang belum punya UI.

## 10 Empat state + error boundary
- Tebakan awal: error saat render `TimelineTab` meng-unmount seluruh tree dari root, jadi seluruh Claim File (tab bar dan Ringkasan) ikut hilang dan layar putih.
- Refleksi: Error render yang tidak ditangkap React 18 menjatuhkan seluruh aplikasi; satu error boundary per tab (dengan `key={tab}`) membatasi dampaknya ke satu panel. Request ID di pesan error menghemat waktu tim support karena satu ID itu bisa dicari langsung di log server, tanpa menebak waktu dan user.

## 11 Menulis test dialog Decline
- Tebakan awal: test yang hanya memeriksa pesan "Alasan wajib dipilih" tetap lolos walau validasi tidak menghentikan request, atau walau error tidak terhubung ke isiannya.
- Refleksi: `getByRole`/`getByLabelText` mengikat test ke perilaku yang dilihat user (dan yang dibacakan screen reader), bukan ke detail implementasi seperti nama class yang bebas berubah. Mutant `key-baru-tiap-klik` paling sulit karena satu-satunya bukti adalah header `Idempotency-Key` yang sama antar request, jadi test harus memperlambat jaringan dan mencatat request.

## 12 Uang, ID, dan tanggal
- Tebakan awal: bilangan bulat aman terbesar `Number.MAX_SAFE_INTEGER` = 9007199254740991, dan `new Date("2026-10-10")` adalah tengah malam UTC sehingga di New York (UTC−4) masih 9 Oktober.
- Refleksi: `new Date("YYYY-MM-DD")` mengubah tanggal kalender menjadi titik waktu, jadi zona waktu bisa menggesernya; tanggal kejadian harus diparse sebagai string. Perhitungan uang (total, pajak, sisa limit) sebaiknya di backend karena butuh presisi (BigInt/decimal) dan satu sumber kebenaran, sementara front end cukup memformat.
