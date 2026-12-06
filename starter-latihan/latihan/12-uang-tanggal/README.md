# Latihan 12 — Uang, ID, dan tanggal (15 menit)

**Bagian modul:** 17 (angka, uang, ID, dan tanggal)
**File yang diubah:** `formatters.ts`
**Cek:** `npm run latihan -- 12`

## Konteks
- Nilai settlement besar tampil selisih 1 rupiah.
- Klaim nomor `9007199254740993` dibuka, tetapi yang tampil detail klaim `…992`.
- Rekan di kantor perwakilan New York melihat tanggal kejadian **9 Oktober**, padahal di sistem tercatat 10 Oktober.

## 1. Tebak dulu (2 menit)
*Berapa bilangan bulat terbesar yang bisa disimpan `number` JavaScript tanpa kehilangan presisi?
Dan jam berapa (di zona waktu mana) yang dimaksud `new Date("2026-10-10")`?*

> Catatan: modul bagian 17 menyebut `Number(amount)` masih aman untuk **menampilkan** nilai rupiah yang umum.
> Latihan ini sengaja menguji kasus ekstrem (di atas 2^53) supaya batasnya terasa. `Intl.NumberFormat` boleh dipakai
> (dengan `BigInt`); spasi setelah "Rp" diabaikan oleh test.

## 2. Tugas
1. `formatRupiah(amount: string)`: format sebagai teks, **tanpa** mengubah ke `number`.
2. `toClaimId(raw: unknown)`: terima hanya string angka; tolak (throw) `number` dan string non-angka.
3. `formatLossDate(iso: string)`: hasil `"10 Oktober 2026"` di zona waktu mana pun, **tanpa** `new Date`.

## 3. Kriteria selesai
- [ ] `npm run latihan -- 12` → ✅ LULUS (4 test, dijalankan dengan `TZ=America/New_York`)

## 4. Petunjuk
<details><summary>Petunjuk 1</summary>

`Number.MAX_SAFE_INTEGER` = 9007199254740991. `new Date("YYYY-MM-DD")` = tengah malam **UTC**, dan di New York (UTC−4)
itu masih tanggal sebelumnya. Tanggal kalender (tanggal lahir, tanggal kejadian) bukan titik waktu.
</details>

<details><summary>Petunjuk 2</summary>

- Ribuan: `amount.replace(/\B(?=(\d{3})+(?!\d))/g, '.')`
- Tanggal: `const [y, m, d] = iso.split('-')` lalu pakai daftar nama bulan.
</details>

Solusi: dibagikan pengajar setelah sesi. Bandingkan dengan jawabanmu setelah lulus.

## 5. Refleksi
Tulis jawabanmu di `REFLEKSI.md` (bagian latihan ini).
- Kenapa `new Date("2026-10-10")` bisa menampilkan 9 Oktober? *(Cek Pemahaman 21)*
- Kenapa perhitungan uang (total, pajak, sisa limit) sebaiknya dilakukan di backend?
