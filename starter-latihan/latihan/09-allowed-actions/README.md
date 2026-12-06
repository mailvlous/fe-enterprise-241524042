# Latihan 09 — Action bar dari `allowedActions` (20 menit)

**Bagian modul:** 13 (workflow di front end: tampilkan, jangan putuskan)
**File yang diubah:** `ActionBar.tsx` (jangan ubah `contract.ts`, `guard.ts`, `tsconfig.json`)
**Cek:** `npm run latihan -- 09` (menjalankan `tsc` lalu test)

## Konteks
`ActionBar` memutuskan sendiri tombol mana yang tampil berdasarkan status dan peran, dengan aturan yang
**disalin** dari backend bulan lalu. Sejak itu admin sudah mengubah limit Supervisor, dan backend menambah aksi
`REQUEST_INFO` di kontrak (`contract.ts`). Akibatnya tombol di layar dan keputusan server tidak lagi sinkron.

## 1. Tebak dulu (2 menit)
*Jika besok backend menambah aksi baru lagi, bagaimana tim front end akan tahu? Lewat test, compiler, atau laporan user?*

## 2. Tugas
1. Render tombol **hanya** dari `claim.allowedActions` (dihitung server untuk user yang login), dengan urutan dari server.
2. Hapus semua aturan "boleh atau tidak" (status, peran) dari front end.
3. Deklarasikan `ACTION_UI` sebagai `Record<ClaimAction, { label: string }>` supaya compiler **memaksa** setiap aksi
   punya UI. Label untuk `REQUEST_INFO`: **"Minta informasi"**.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 09` → ✅ LULUS (tsc bersih, termasuk `guard.ts`, + 4 test)
- [ ] Eksperimen: hapus sementara entri `REQUEST_INFO` dari `ACTION_UI` → `tsc` gagal di `ActionBar.tsx`. Kembalikan.

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

Tanpa anotasi tipe, objek literal hanya punya key yang kamu tulis, jadi compiler tidak tahu ada aksi yang terlewat.
</details>

<details><summary>Petunjuk 2</summary>

```tsx
export const ACTION_UI: Record<ClaimAction, { label: string }> = { …, REQUEST_INFO: { label: 'Minta informasi' } };
claim.allowedActions.map(a => <button key={a} type="button">{ACTION_UI[a].label}</button>)
```
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Admin menaikkan limit Supervisor. Kenapa front end tidak perlu diubah sama sekali? *(Cek Pemahaman 17)*
