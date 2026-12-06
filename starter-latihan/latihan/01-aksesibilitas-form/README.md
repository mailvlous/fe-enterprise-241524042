# Latihan 01 — Dialog Decline yang bisa dipakai tanpa mouse (35 menit)

**Bagian modul:** 1 (HTML semantik & aksesibilitas)
**File yang diubah:** `DeclineDialog.tsx`
**Cek:** `npm run latihan -- 01` (atau `npm run latihan -- 01 --watch` sambil mengerjakan)

## Konteks
Staf klaim yang bekerja cepat memakai keyboard, dan sebagian memakai screen reader. Dialog Decline
di file ini "jalan" dengan mouse, tetapi tidak bisa diselesaikan hanya dengan keyboard.

## 1. Tebak dulu (2 menit, tulis jawabanmu sebelum menjalankan apa pun)
Buka `npm run dev` → `/latihan/01`. Tanpa menyentuh mouse, tekan **Tab** berkali-kali.
Sebelum mencoba: *menurutmu di mana fokus akan berhenti, dan apa yang terjadi saat kamu menekan Enter di kolom Catatan?*

## 2. Tugas
1. Selesaikan alur decline dengan keyboard saja. Catat setiap titik yang macet.
2. Jalankan **Lighthouse → Accessibility** (Chrome DevTools) dan catat skornya: **sebelum: ___**
3. Perbaiki `DeclineDialog.tsx` dengan **elemen native** dan atribut yang tepat. Jangan menambah library.
4. Jalankan Lighthouse lagi: **sesudah: ___**

## 3. Kriteria selesai
- [ ] `npm run latihan -- 01` → ✅ LULUS (5 test)
- [ ] Alur decline bisa diselesaikan dengan Tab / Enter / Esc saja
- [ ] Skor Lighthouse Accessibility naik dan tercatat di atas

## 4. Petunjuk (buka hanya jika macet > 5 menit)
<details><summary>Petunjuk 1</summary>

Elemen apa yang **otomatis** bisa difokus dan bereaksi pada Enter/Spasi? Elemen apa yang membuat Enter
menyubmit isian? Untuk dialog, HTML punya elemen `<dialog>` dengan `showModal()`.
</details>

<details><summary>Petunjuk 2</summary>

- `<button type="button">` untuk pembuka, `<dialog aria-labelledby=…>` + judul `<h2 id=…>`.
- Bungkus isian dengan `<form onSubmit>`, pakai `<label htmlFor>` + `id` (gunakan `useId()`).
- Error: `aria-invalid` pada select, `aria-describedby` menunjuk `id` elemen pesan error.
- Setelah membungkus dengan `<form>`, ada satu tombol yang tiba-tiba berperilaku aneh. Kenapa? (Lihat test "Batal".)
- Fokus kembali ke tombol pembuka: dengarkan event `close` pada dialog, lalu panggil `focus()` lewat `ref`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi (tulis 1–2 kalimat)
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Sebutkan tiga perilaku yang hilang ketika memakai `<div onClick>` sebagai tombol. *(Cek Pemahaman 1)*
- Kenapa tombol "Batal" sempat menyubmit form, dan apa perbaikannya? *(Cek Pemahaman 2)*
