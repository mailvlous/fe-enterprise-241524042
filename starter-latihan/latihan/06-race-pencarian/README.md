# Latihan 06 — Race condition pada pencarian polis (30 menit)

**Bagian modul:** 10 (race condition, lifecycle)
**File yang diubah:** `PolicySearch.tsx`
**Cek:** `npm run latihan -- 06` (±3 detik, karena memakai timer sungguhan)

## Konteks
"Saya mengetik `ab`, tapi hasil yang muncul polis `A-…`." Bug ini **tidak pernah muncul di localhost yang cepat**.

## 1. Tebak dulu, lalu buktikan (8 menit)
1. Baca `PolicySearch.tsx`. *Tulis urutan kejadian yang membuat hasil "a" muncul padahal kotak berisi "ab".*
2. Buktikan: `npm run dev` → `/latihan/06`, DevTools → Network → **Slow 3G**. Ketik `a`, tunggu ±1 detik, ketik `b`.
   Lihat urutan request dan response di tab Network.

## 2. Tugas
1. **Debounce** (`DEBOUNCE_MS = 300`): mengetik cepat hanya mengirim satu request.
2. **Batalkan** request yang tidak relevan lagi (`AbortController`, atau `signal` dari TanStack Query).
3. Pastikan hasil yang tampil **selalu** milik kata yang sedang ada di kotak pencarian.

Catatan: contoh di modul bagian 10 memakai 350 ms dan minimal 3 huruf. Latihan ini memakai **300 ms tanpa batas minimal**
(kata `ab` harus tetap mencari).

## 3. Kriteria selesai
- [ ] `npm run latihan -- 06` → ✅ LULUS (2 test)
- [ ] Dengan Slow 3G, bug tidak bisa direproduksi lagi

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

Ada dua masalah berbeda: terlalu banyak request (debounce) dan jawaban lama datang belakangan (abort / abaikan).
Debounce saja **tidak cukup**: jika user berhenti mengetik 350 ms lalu lanjut, dua request tetap terkirim.
</details>

<details><summary>Petunjuk 2</summary>

Opsi A (tanpa library), semuanya di dalam satu `useEffect([q])`:
```ts
const controller = new AbortController();
const id = setTimeout(() => {
  searchPolicies(q, controller.signal)
    .then(setResults)
    .catch(err => { if (err.name !== 'AbortError') throw err; }); // abaikan HANYA pembatalan
}, DEBOUNCE_MS);
return () => { clearTimeout(id); controller.abort(); };
```
Opsi B: hook `useDebouncedValue` + `useQuery({ queryKey: ['policies', term], queryFn: ({ signal }) => searchPolicies(term, signal) })`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Kenapa hasil pencarian bisa tidak sesuai kata di kotak pencarian, dan apa dua perbaikannya? *(Cek Pemahaman 14)*
