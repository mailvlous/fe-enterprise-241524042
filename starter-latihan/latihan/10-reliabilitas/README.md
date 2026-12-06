# Latihan 10 — Empat state, error boundary, dan request ID (25 menit)

**Bagian modul:** 15 (reliabilitas dan observability)
**File yang diubah:** `ClaimFile.tsx`, `DocumentsTab.tsx`, dan file baru `TabErrorBoundary.tsx` (jangan ubah `TimelineTab.tsx`)
**Cek:** `npm run latihan -- 10`

## Konteks
- "Saya buka tab Timeline, lalu **seluruh layar putih**. Saya harus menutup tab browser."
- "Tab Dokumen kosong saja. Saya tidak tahu apakah dokumennya memang belum ada, masih dimuat, atau gagal."
- Tim support: "User melapor 'error', tapi kami tidak bisa menemukan log-nya di server."

## 1. Tebak dulu (2 menit)
`TimelineTab` melempar error saat render. *Bagian mana dari halaman yang ikut hilang, dan kenapa?*

## 2. Tugas
1. Buat `TabErrorBoundary` (class component dengan `getDerivedStateFromError`). Pasang **satu per tab** di `ClaimFile`.
   Pesan: `"<nama tab> gagal dimuat. Kode error: <id>"` dalam `role="alert"`, plus tombol "Coba lagi".
2. Beri `DocumentsTab` **empat state**: memuat (`Memuat…`), error (`role="alert"` + request ID dari `ApiError.requestId`),
   kosong (`Belum ada dokumen`), dan sukses.
3. Jangan "memperbaiki" `TimelineTab`. Error yang tak terduga akan selalu ada, dan yang dilatih di sini adalah cara membatasi dampaknya.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 10` → ✅ LULUS (4 test)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

Di React 18, error saat render yang tidak ditangkap akan meng-unmount **seluruh** tree. Error boundary hanya bisa
dibuat sebagai class component. Ia menangkap error render dari anak-anaknya, tetapi tidak menangkap error di event handler atau Promise.
</details>

<details><summary>Petunjuk 2</summary>

```tsx
static getDerivedStateFromError(error: Error) { return { error, errorId: crypto.randomUUID().slice(0, 8) }; }
// di ClaimFile:
<TabErrorBoundary key={tab} name={tab}> … </TabErrorBoundary>
```
`key={tab}` membuat boundary baru saat pindah tab. `useQuery` memberi `isPending`, `isError`, `error`, `data`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- User melapor layar putih setelah deploy siang hari. Apa kemungkinan penyebabnya dan bagaimana mencegahnya? *(Cek Pemahaman 19)*
- Kenapa request ID di pesan error menghemat waktu tim support?
