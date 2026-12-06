# Latihan 08 — Query key dan invalidation (25 menit, + bonus 40 menit)

**Bagian modul:** 9 (server state: cache, query key, invalidation)
**File yang diubah:** `queries.ts`, `DeclineQuick.tsx`
**Cek:** `npm run latihan -- 08` · Bonus: `npm run latihan -- 08 --bonus`

## Konteks
Dua laporan:
1. "Setelah saya decline klaim, halaman detail sudah benar, tapi **My Work** masih menampilkan klaim itu sampai saya refresh."
2. "Saya ganti filter Claims Register ke *Menunggu authority*, tapi daftarnya **tidak berubah**."

## 1. Tebak dulu (3 menit)
Baca `queries.ts`. *Bagi cache, apa bedanya `register({ status: 'DECLINED' })` dengan `register({ status: 'PENDING_AUTHORITY' })`?*
Baca `onSuccess` di `DeclineQuick.tsx`. *Data apa saja yang ikut berubah setelah sebuah klaim ditolak?*

## 2. Tugas
1. Perbaiki query key agar memuat **semua parameter** yang memengaruhi hasil.
2. Setelah decline sukses, **invalidate** semua data yang ikut berubah (bukan hanya detail).

## 3. Kriteria selesai
- [ ] `npm run latihan -- 08` → ✅ LULUS (2 test)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

Key adalah **identitas** data. Dua filter berbeda dengan key yang sama berarti cache menganggap keduanya data yang sama.
Setelah mutasi, tanyakan: "layar mana saja yang menampilkan klaim ini?"
</details>

<details><summary>Petunjuk 2</summary>

- `queryKey: [...claimQueries.all, 'register', filter]`
- `queryClient.invalidateQueries({ queryKey: claimQueries.all })` dan `({ queryKey: ['my-work'] })`. Key hierarkis membuat
  satu invalidate di prefix `['claims']` menyegarkan register dan detail sekaligus.
</details>

## 5. Bonus (opsional): buat sendiri cache-nya
Implementasikan `bonus/miniCache.ts` (`fetchQuery`, `subscribe`, `setQueryData`, `invalidate`) sampai
`npm run latihan -- 08 --bonus` lulus. Kamu akan paham kenapa TanStack Query ada: deduplikasi, staleTime,
prefix per elemen (`['claims','detail','1']` tidak boleh mengenai `'10'`), dan pembatalan saat pemakai terakhir pergi.

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 6. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Setelah decline, detail sudah benar tetapi My Work belum. Apa yang terlewat? *(Cek Pemahaman 13)*
