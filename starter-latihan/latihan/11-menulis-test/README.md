# Latihan 11 — Menulis test untuk dialog Decline (35 menit)

**Bagian modul:** 18 (testing: Testing Library + MSW)
**File yang diubah:** `DeclineDialog.test.tsx` saja (komponennya sudah benar)
**Cek:** `npm run latihan -- 11`

## Konteks
`DeclineDialog.tsx` sudah benar. Tugasmu memastikan ia **tetap** benar setelah orang lain mengubahnya. Test yang
lulus belum tentu test yang baik: test yang baik **gagal** ketika perilaku penting rusak.

## Cara penilaian (mutation testing, versi sederhana)
Folder `mutants/` berisi 4 salinan `DeclineDialog` yang masing-masing **dirusak di satu perilaku**.
`npm run latihan -- 11` menjalankan test-mu:
1. pada `DeclineDialog.tsx` asli: harus **lulus**, dengan minimal 4 test;
2. pada setiap mutant: harus **gagal**, artinya mutant itu "tertangkap" ✅.

Mutant yang "lolos" ❌ berarti ada perilaku penting yang belum dijaga test-mu.
*Jangan membuka folder `mutants/` sebelum selesai; anggap saja itu commit dari rekan yang belum kamu lihat.*

## 1. Tebak dulu (2 menit)
*Jika test "alasan wajib" kamu hanya memeriksa bahwa pesan "Alasan wajib dipilih" muncul, bug apa yang masih bisa lolos?*

## 2. Tugas
Ganti keempat `it.todo` dengan test sungguhan:
1. **Alasan wajib:** pesan terhubung ke isian Alasan (`toHaveAccessibleDescription`) **dan** tidak ada request terkirim.
2. **422:** server menolak isian Catatan → pesan tampil di isian Catatan.
3. **409:** klaim versi usang → `role="alert"` berisi "Klaim sudah diubah".
4. **Klik ganda:** `user.dblClick` pada Kirim → hanya **satu** request.

Aturan: cari elemen dengan `getByRole` / `getByLabelText`, bukan class CSS; palsukan API dengan MSW, bukan mock `fetch`.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 11` → semua mutant tertangkap ✅ dan ✅ LULUS

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

- Variabel `posts` di file test sudah mencatat setiap POST yang terkirim. Pakai itu untuk membuktikan "tidak ada request".
- Untuk membuktikan "tidak ada request", tunggu sebentar dulu (`await new Promise(r => setTimeout(r, 50))`), lalu periksa.
- Untuk klik ganda, request harus **lambat** supaya klik kedua terjadi saat request pertama masih berjalan.
</details>

<details><summary>Petunjuk 2</summary>

```ts
const { user } = renderWithProviders(<DeclineDialog claim={claimFixture()} />);
await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
await user.click(screen.getByRole('button', { name: 'Kirim' }));
await waitFor(() => expect(screen.getByLabelText('Catatan')).toHaveAccessibleDescription('…'));
```
Klik ganda: `server.use(http.post('/api/claims/:id/actions/decline', async () => { await delay(150); }))`, lalu
`await user.dblClick(…)`, tunggu `db.transactions` berisi 1, dan periksa `posts`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Kenapa test sebaiknya mencari tombol dengan `getByRole`, bukan lewat class CSS? *(Cek Pemahaman 22)*
- Mutant mana yang paling sulit ditangkap, dan kenapa?
