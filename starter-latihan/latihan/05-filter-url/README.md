# Latihan 05 — Filter Claims Register pindah ke URL (20 menit)

**Bagian modul:** 8 (di mana state disimpan)
**File yang diubah:** `ClaimsRegister.tsx`
**Cek:** `npm run latihan -- 05`

## Konteks
Supervisor memfilter Claims Register ke status *Ditolak*, membuka satu klaim, lalu menekan **Back**.
Filternya hilang. Ia juga tidak bisa mengirim link "daftar klaim yang ditolak" ke rekannya.

## 1. Tebak dulu (2 menit)
Filter saat ini disimpan di `useState`. *Sebutkan dua hal yang dilakukan user sehari-hari yang membuat filter itu hilang.*

## 2. Tugas
Pindahkan `status` dan `q` dari `useState` ke URL (`useSearchParams` dari React Router), sehingga:
1. Membuka `/claims?status=DECLINED` langsung menampilkan klaim yang ditolak (sama dengan refresh atau link dari rekan).
2. Mengubah filter memperbarui URL.
3. Tombol Back mengembalikan filter sebelumnya.
4. Kata pencarian ikut tersimpan di URL.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 05` → ✅ LULUS (4 test)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

Jangan menyalin isi URL ke `useState`, karena itu justru membuat dua sumber kebenaran. Baca nilainya langsung
dari `params.get('status')` setiap render, dan tulis lewat `setParams`.
</details>

<details><summary>Petunjuk 2</summary>

```ts
const [params, setParams] = useSearchParams();
setParams(prev => { const next = new URLSearchParams(prev); next.set('status', value); return next; });
```
Isi URL bisa diketik siapa saja. Validasi `status` terhadap `CLAIM_STATUSES` sebelum dipakai.
Untuk input pencarian, pertimbangkan `{ replace: true }` supaya setiap huruf tidak menjadi entri history.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Dua masalah yang dialami user ketika filter disimpan di `useState`, dan kenapa URL adalah rumah yang tepat. *(Cek Pemahaman 12)*
