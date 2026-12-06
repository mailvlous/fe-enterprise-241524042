# Latihan 02 — Klinik CSS: tiga layout yang "hampir benar" (30 menit)

**Bagian modul:** 2 (CSS: box model, Flexbox/Grid, stacking context, sticky)
**File yang diubah:** `klinik.css`, `Dropdown.tsx`
**Cek:** `npm run latihan -- 02` **dan** checklist manual di bawah (`npm run dev` → `/latihan/02`)

## Konteks
Tiga keluhan dari user Claim File:
- **A.** "Nomor polis yang panjang membuat halaman bisa digeser ke samping."
- **B.** "Menu *Aksi lain* terpotong, padahal z-index-nya sudah 99999."
- **C.** "Header tabel Claims Register hilang saat saya scroll ke bawah."

## 1. Tebak dulu (3 menit)
Untuk setiap kasus, tulis dugaanmu **sebelum** membuka DevTools: properti CSS mana yang menjadi biang masalahnya?

## 2. Tugas
Pakai DevTools (Elements → Computed, dan Layers/3D view bila perlu) untuk **membuktikan** dugaanmu, lalu perbaiki:
1. **A:** nomor polis terpotong dengan elipsis; tidak ada scroll horizontal di lebar **1280 px** maupun **768 px**.
2. **B:** menu tampil utuh di atas kartu. Gunakan **portal** (`createPortal` ke `document.body`) dan token `--z-dropdown` (lihat `src/styles/tokens.css`).
3. **C:** header tabel tetap terlihat saat daftar di-scroll.
4. Hapus `!important` dan z-index angka ajaib.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 02` → ✅ LULUS
- [ ] Checklist manual (cek di browser, DevTools → Toggle device toolbar):
  - [ ] A: di 1280 px dan 768 px elipsis bekerja dan tidak ada scroll horizontal
  - [ ] B: menu *Aksi lain* tampil utuh
  - [ ] C: header tabel tetap terlihat saat tabel di-scroll

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

- A: elemen mana yang sebenarnya menjadi *item flex*: `.cf-policy` atau pembungkusnya? Berapa nilai default `min-width` untuk item flex? Dan `1fr` di Grid sebenarnya sama dengan `minmax(?, 1fr)`?
- B: properti apa di `.card` yang membuat stacking context baru dan sekaligus memotong isinya?
- C: `position: sticky` menempel pada *scroll container* terdekat. Elemen mana yang menjadi scroll container di sini, dan apakah ia benar-benar di-scroll?
</details>

<details><summary>Petunjuk 2</summary>

- A: `min-width: 0` pada item flex yang membungkus nomor polis (`.cf-meta`), bukan pada teksnya, dan `grid-template-columns: minmax(0, 1fr) 320px`, plus media query untuk 768 px.
- B: render `<ul role="menu">` dengan `createPortal(…, document.body)`, `position: fixed`, posisi dari `getBoundingClientRect()` tombol.
- C: jadikan `.register` scroll container sungguhan (`overflow: auto; max-height: …`), atau hilangkan `overflow: hidden`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Kenapa elipsis tidak bekerja di dalam baris flex? *(Cek Pemahaman 3)*
- Kenapa `z-index: 99999` tetap kalah? *(Cek Pemahaman 4)*
