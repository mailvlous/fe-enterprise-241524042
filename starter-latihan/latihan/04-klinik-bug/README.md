# Latihan 04 — Klinik bug JavaScript & React (35 menit)

**Bagian modul:** 3.1–3.2 (truthy/falsy, mutasi), 4 (async), 5 (closure), 6 (`key`)
**File yang diubah:** kelima file `.ts/.tsx` di folder ini (satu bug per file)
**Cek:** `npm run latihan -- 04 --watch` lalu kerjakan satu per satu sampai semua hijau

## Konteks
Lima laporan bug kecil dari Claims Handler. Setiap bug dibuat dari kode yang **terlihat benar**.
Kerjakan dengan ritme yang sama: **tebak → buktikan → perbaiki → jelaskan**. Kira-kira 7 menit per bug.

| Bug | File | Laporan user |
|---|---|---|
| A | `PendingBadge.tsx` | "Ada angka 0 aneh di pojok kanan atas." |
| B | `SortedClaims.tsx` | "Setelah membuka panel ringkasan, urutan tabel utama ikut berubah." |
| C | `uploadAll.ts` | "Toast bilang 'selesai, 0 gagal', padahal file saya ditolak." |
| D | `useJobPolling.ts` | "Tab Network penuh request status job, padahal job sudah selesai sejam lalu." |
| E | `DocumentNotes.tsx` | "Catatan yang saya ketik pindah ke dokumen lain setelah saya menghapus satu dokumen." |

## 1. Tebak dulu (untuk setiap bug, sebelum mengubah kode)
Tulis satu kalimat: *baris mana yang salah, dan kenapa bisa begitu?* Lalu jalankan test-nya untuk membuktikan.

## 2. Kriteria selesai
- [ ] `npm run latihan -- 04` → ✅ LULUS (7 test)
- [ ] Untuk setiap bug, kamu bisa menjelaskan penyebabnya dalam satu kalimat (lihat Refleksi)

## 3. Petunjuk
<details><summary>Petunjuk 1</summary>

- A: apa hasil dari `0 && <X/>`? Apa yang dirender React untuk angka?
- B: apakah `Array.prototype.sort` mengembalikan array baru?
- C: apakah `forEach` menunggu callback `async`? Kapan `return` dijalankan?
- D: nilai `status` mana yang "dilihat" callback `setInterval`, yaitu nilai saat effect dijalankan pertama kali? Dan siapa yang menghentikan interval saat komponen hilang?
- E: dengan `key={index}`, setelah item pertama dihapus, item mana yang dianggap React "sama" dengan input yang tadi kamu ketik?
</details>

<details><summary>Petunjuk 2</summary>

- A: `count > 0 && …`
- B: `[...claims].sort(…)` atau `claims.toSorted(…)`
- C: `Promise.allSettled(files.map(upload))` lalu pisahkan `fulfilled`/`rejected`
- D: putuskan berhenti dari hasil `getStatus` terbaru, dan kembalikan cleanup `clearInterval` dari effect
- E: `key={doc.id}`
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 4. Refleksi (satu kalimat per bug)
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- A → *Cek Pemahaman 5* · B → *6* · C → *8* · D → *9* · E → *10*
