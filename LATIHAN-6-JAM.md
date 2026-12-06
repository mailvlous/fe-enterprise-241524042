# Latihan 6 Jam — Front End Enterprise yang Andal

**12 latihan, 360 menit**, mengikuti [modul](Reliable_FrontEnd_Enterprise.md).
Semua latihan ada di `starter-latihan/` (mulai dari [starter-latihan/README.md](starter-latihan/README.md)).

**Kenapa lebih efisien:** setiap latihan dimulai dari kode yang sudah rusak (tanpa setup), punya test sebagai
kriteria selesai yang bisa dicek sendiri, dan petunjuk bertahap supaya tidak macet lama.
**Kenapa tetap mendalam:** setiap latihan dimulai dengan *Tebak dulu* (prediksi sebelum mencoba), menuntut
pembuktian (test, DevTools, Slow 3G), dan diakhiri *Refleksi* yang terhubung ke Cek Pemahaman modul.

| # | Latihan | Menit | Bagian modul | Yang dilatih | Cek Pemahaman |
|---|---|---|---|---|---|
| 01 | [Dialog Decline tanpa mouse](starter-latihan/latihan/01-aksesibilitas-form/README.md) | 35 | 1 | Elemen native, label, `aria-invalid`/`aria-describedby`, fokus, Lighthouse | 1, 2 |
| 02 | [Klinik CSS](starter-latihan/latihan/02-klinik-css/README.md) | 30 | 2 | `min-width: 0`, `minmax(0,1fr)`, portal + token z-index, sticky | 3, 4 |
| 03 | [TS strict + Zod](starter-latihan/latihan/03-ts-zod/README.md) | 45 | 3 | `strict`, `noUncheckedIndexedAccess`, `never`, `unknown`, validasi runtime | 7 |
| 04 | [Klinik bug JS/React](starter-latihan/latihan/04-klinik-bug/README.md) | 35 | 3, 4, 5, 6 | `0 &&`, `sort` memutasi, `forEach async`, closure basi, `key={index}` | 5, 6, 8, 9, 10 |
| 05 | [Filter ke URL](starter-latihan/latihan/05-filter-url/README.md) | 20 | 8 | `useSearchParams`, refresh, Back, link yang bisa dibagikan | 12 |
| 06 | [Race condition pencarian](starter-latihan/latihan/06-race-pencarian/README.md) | 30 | 10 | Debounce, `AbortController`/`signal`, Slow 3G | 14 |
| 07 | [Mutasi aman](starter-latihan/latihan/07-mutasi-aman/README.md) | 40 | 11 | Tombol terkunci, Idempotency-Key per niat, `If-Match`, `409` | 15 |
| 08 | [Query key & invalidation (+ bonus cache sendiri)](starter-latihan/latihan/08-invalidate/README.md) | 25 (+40) | 9 | Key lengkap, invalidate setelah mutasi | 13 |
| 09 | [Action bar dari `allowedActions`](starter-latihan/latihan/09-allowed-actions/README.md) | 20 | 13 | Server memutuskan, `Record<ClaimAction, …>` | 17 |
| 10 | [Empat state + error boundary](starter-latihan/latihan/10-reliabilitas/README.md) | 25 | 15 | Pending/error/empty/success, boundary per tab, request ID | 19 |
| 11 | [Menulis test dialog Decline](starter-latihan/latihan/11-menulis-test/README.md) | 35 | 18 | Testing Library + MSW, dinilai dengan mutant | 22 |
| 12 | [Uang, ID, tanggal](starter-latihan/latihan/12-uang-tanggal/README.md) | 15 | 17 | String untuk uang/ID, tanggal kalender tanpa `Date` | 21 |

## Checklist keamanan (saat review kode)
- [ ] Cari `dangerouslySetInnerHTML`: apakah isinya bisa berasal dari input user? Jika ya, sanitasi atau render sebagai teks.
- [ ] Cari `localStorage`/`sessionStorage`: tidak boleh ada token. Alternatifnya pola BFF + cookie `HttpOnly`.
- [ ] Menyembunyikan tombol bukan otorisasi: setiap aksi tetap dicek di server.
- [ ] Error CORS di development diatasi dengan proxy Vite, bukan `Access-Control-Allow-Origin: *`.
