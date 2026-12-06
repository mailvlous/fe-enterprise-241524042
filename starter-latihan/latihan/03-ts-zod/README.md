# Latihan 03 — TypeScript strict + validasi runtime dengan Zod (45 menit)

**Bagian modul:** 3.4 (TypeScript yang melindungi) dan 3.5 (validasi di batas sistem)
**File yang diubah:** `statusLabel.ts`, `claimApi.ts`, `formatClaim.ts`, `toMessage.ts` (jangan ubah `tsconfig.json` dan file test)
**Cek:** `npm run latihan -- 03` (menjalankan `tsc` lalu test)

## Konteks
`tsconfig.json` latihan ini sudah menyalakan `strict` dan `noUncheckedIndexedAccess`. Hasilnya, kode yang
dulu "aman-aman saja" kini penuh error. Di produksi, backend juga pernah mengirim `settlementAmount: null` dan
pernah salah mengganti nama field, dan aplikasi crash di dalam komponen.

## 1. Tebak dulu (3 menit)
Baca `claimApi.ts`. Jika backend mengirim `settlemntAmount` (salah ketik) dan bukan `settlementAmount`:
*di baris mana error akan muncul, dan apakah TypeScript akan memperingatkanmu?*

## 2. Tugas
1. Jalankan `npm run latihan -- 03` dan baca setiap error `tsc`. Perbaiki **tanpa** `any` dan **tanpa** `as` (kecuali `as const`).
2. Tambahkan **exhaustive check** `never` pada `statusLabel` supaya status baru = error kompilasi.
3. Ganti `toMessage(err: any)` menjadi `toMessage(err: unknown)` dan periksa jenis error dengan aman.
4. Tulis **schema Zod sendiri** untuk `ClaimDetail` di `claimApi.ts` (jangan impor schema dari `src/`). Jika data
   tidak sesuai kontrak, lempar `ClaimDataError` dengan pesan yang menyebut nama field-nya.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 03` → ✅ LULUS (tsc bersih + 7 test)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

- `noUncheckedIndexedAccess` membuat `docs[0]` bertipe `T | undefined`. Operator apa yang cocok?
- Fungsi dengan `switch` yang tidak menangani semua kasus mengembalikan `undefined` diam-diam.
- `http.get<unknown>(...)` lalu `Schema.safeParse(data)`: hasilnya `{ success, data }` atau `{ success, error }`.
</details>

<details><summary>Petunjuk 2</summary>

```ts
default: { const unreachable: never = s; return unreachable; }
```
```ts
const result = ClaimDetailSchema.safeParse(await http.get<unknown>(url));
if (!result.success) throw new ClaimDataError(result.error.issues.map(i => i.path.join('.')).join(', '));
```
Untuk `toMessage`: `if (err instanceof ApiError) …; if (err instanceof Error) …; return 'Terjadi kesalahan tak dikenal';`
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- `as ClaimDetail` sudah dipakai, tetapi aplikasi tetap crash karena `null`. Kenapa TypeScript tidak menangkapnya? *(Cek Pemahaman 7)*
- Apa bedanya `any` dan `unknown` bagi orang yang membaca kodemu enam bulan lagi?
