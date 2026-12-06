# Latihan 07 — Mutasi aman: klik ganda, retry, dan konflik versi (40 menit)

**Bagian modul:** 11 (mutasi aman)
**File yang diubah:** `useClaimAction.ts`, `GrantAuthorityButton.tsx`
**Cek:** `npm run latihan -- 07`

## Konteks
Tombol **Grant authority** di jaringan kantor cabang yang lambat:
- Supervisor mengklik 3 kali karena layar tidak merespons → 3 request.
- Koneksi putus saat request pertama → klik ulang tercatat sebagai keputusan **baru**.
- Supervisor lain baru saja men-decline klaim yang sama → keputusan saling timpa.
- Setelah grant, layar menampilkan "Settlement disetujui", padahal untuk nilai di atas limit, server masih menunggu Manager.

## 1. Tebak dulu (3 menit)
Di `useClaimAction.ts`, `crypto.randomUUID()` dipanggil **di dalam** `mutationFn`.
*Apa akibatnya bagi backend ketika user menekan "coba lagi" setelah koneksi putus?*

## 2. Tugas: tiga lapis perlindungan
1. **Tombol terkunci** selama proses (teks "Memproses…").
2. **Idempotency-Key per niat aksi**: sama untuk setiap retry, baru diganti setelah sukses.
3. **If-Match + penanganan 409**: tampilkan `role="alert"` berisi pesan server dan tombol **Muat ulang**.
4. **Status dari server**: tampilkan status dari jawaban server, jangan menebak dan jangan mengubah `claim` (props) secara langsung.

Coba juga di browser: `npm run dev` → `/latihan/07`. Pakai Slow 3G atau Offline, dan tombol "Simulasikan supervisor lain".

## 3. Kriteria selesai
- [ ] `npm run latihan -- 07` → ✅ LULUS (5 test)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

- Key harus hidup lebih lama dari satu request, tetapi tidak lebih lama dari satu niat. Hook React apa yang menyimpan
  nilai di antara render tanpa memicu render ulang?
- `useMutation` sudah memberi `isPending`, `error`, dan `data`. `data` adalah jawaban server.
</details>

<details><summary>Petunjuk 2</summary>

```ts
const idempotencyKey = useRef(crypto.randomUUID());
// mutationFn: … idempotencyKey: idempotencyKey.current
// onSuccess: updated => { idempotencyKey.current = crypto.randomUUID(); queryClient.setQueryData([...], updated); … }
```
Di tombol: `const current = grant.data ?? claim;` dan
`grant.error instanceof ApiError && grant.error.status === 409`.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Kenapa menonaktifkan tombol saja belum cukup untuk mencegah pembayaran ganda? *(Cek Pemahaman 15)*
