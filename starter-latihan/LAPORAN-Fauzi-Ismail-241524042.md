# Laporan Latihan — Fauzi Ismail 241524042

Dibuat: 6/12/2026, 15.28.43 · Node v24.13.0 · **12/12 latihan lulus**

## Status

| # | Latihan | Status |
|---|---|---|
| 01 | aksesibilitas-form | ✅ lulus |
| 02 | klinik-css | ✅ lulus |
| 03 | ts-zod | ✅ lulus |
| 04 | klinik-bug | ✅ lulus |
| 05 | filter-url | ✅ lulus |
| 06 | race-pencarian | ✅ lulus |
| 07 | mutasi-aman | ✅ lulus |
| 08 | invalidate | ✅ lulus |
| 09 | allowed-actions | ✅ lulus |
| 10 | reliabilitas | ✅ lulus |
| 11 | menulis-test | ✅ lulus |
| 12 | uang-tanggal | ✅ lulus |

## Refleksi
Isi bagian setiap latihan yang kamu kerjakan, cukup 1–2 kalimat per poin. File ini otomatis ikut masuk ke laporan
(`npm run laporan`). Pertanyaan lengkapnya ada di bagian *Refleksi* README setiap latihan.

### 01 Dialog Decline tanpa mouse
- Tebakan awal: Tab pertama akan berhenti di `<select>` (tombol "Decline" hanya `<div onClick>`, jadi tidak bisa difokus), Enter di kolom Catatan tidak melakukan apa pun karena tidak ada `<form>`, dan Esc tidak menutup apa pun. Fokus juga tidak kembali ke tombol pembuka setelah dialog ditutup.
- Skor Lighthouse sebelum / sesudah: belum diukur di lingkungan ini (tidak ada Chrome/Lighthouse); yang dipakai sebagai bukti adalah 5 test aksesibilitas.
- Refleksi: Tiga perilaku yang hilang dari `<div onClick>` adalah bisa difokus dengan Tab, bisa diaktifkan dengan Enter/Spasi, dan punya peran/status yang dibacakan screen reader. Tombol "Batal" sempat menyubmit karena di dalam `<form>` tombol tanpa `type` default-nya `submit`, jadi perbaikannya `type="button"`.

### 02 Klinik CSS
- Tebakan awal: (A) elipsis gagal karena item flex punya `min-width: auto` sehingga `.cf-meta` melebar mengikuti teks dan `1fr` di Grid sama dengan `minmax(auto, 1fr)`; (B) `z-index: 99999` kalah karena `.card` punya `overflow: hidden` + `transform` yang membuat stacking context baru sekaligus memotong isinya; (C) `position: sticky` mati karena `.register` bukan scroll container sungguhan (`overflow: hidden`).
- Refleksi: Elipsis butuh wadah yang benar-benar dibatasi (`min-width: 0` pada item flex dan `minmax(0, 1fr)`), bukan properti pada teksnya. `z-index` hanya berlaku di dalam stacking context yang sama; portal ke `document.body` menghilangkan batas potong kartu, jadi `position: fixed` + `--z-dropdown` cukup.
- Catatan checklist manual: perbaikan A/B/C sudah diterapkan di CSS dan `Dropdown` (portal), tetapi verifikasi visual di 1280 px/768 px tetap perlu dibuka di browser.

### 03 TypeScript strict + Zod
- Tebakan awal: salah ketik `settlemntAmount` tidak akan memicu error di TypeScript sama sekali, karena `http.get<any>` + `as ClaimDetail` mematikan pemeriksaan; error baru muncul saat runtime ketika `formatSettlement` memanggil `.replace` pada `undefined`.
- Refleksi: `as ClaimDetail` hanya janji tipe, bukan pemeriksaan; `null` dari backend tetap lolos ke runtime karena TypeScript tidak melihat data jaringan. `any` mematikan compiler dan memaksa pembaca menebak bentuk data, sedangkan `unknown` memaksa kita memvalidasi (Zod) sebelum memakai apa pun.

### 04 Klinik bug JS/React
- Tebakan awal: A `0 && <X/>` dirender React sebagai teks "0"; B `sort` memutasi array props; C `forEach(async …)` tidak ditunggu; D closure `status` di `setInterval` selalu "RUNNING" awal dan tidak ada cleanup; E `key={index}` membuat input berpindah pemilik setelah item dihapus.
- Refleksi (A–E, satu kalimat per bug):
  - A: `count && …` merender angka `0`; perbaikan `count > 0`.
  - B: `Array.prototype.sort` mengurutkan array di tempat; perbaikan salin dulu (`[...claims]`).
  - C: `forEach` tidak menunggu callback async sehingga `return` jalan lebih dulu; perbaikan `Promise.allSettled`.
  - D: callback interval melihat `status` dari render pertama dan tidak pernah dibersihkan; perbaikan berhenti dari hasil `getStatus` + cleanup `clearInterval`.
  - E: `key={index}` membuat React menganggap item ke-2 "sama" setelah item pertama hilang; perbaikan `key={doc.id}`.

### 05 Filter ke URL
- Tebakan awal: Filter hilang saat refresh/halaman ditutup, saat menekan Back dari halaman detail klaim, dan tidak bisa dibagikan sebagai link ke rekan.
- Refleksi: `useState` hidup hanya selama komponen ter-mount, jadi navigasi dan refresh menghapusnya; URL adalah state yang dimiliki browser sehingga bisa di-bookmark, di-share, dan ikut history. Nilai dari URL tetap divalidasi terhadap `CLAIM_STATUSES` karena bisa diketik siapa saja.

### 06 Race condition pencarian polis
- Tebakan awal: request "a" (lambat) dikirim lebih dulu, lalu request "ab" (cepat) selesai lebih dulu; ketika jawaban "a" datang belakangan ia menimpa `results` padahal kotak berisi "ab".
- Refleksi: Hasil bisa tidak sesuai karena dua request berjalan paralel tanpa urutan jaminan; dua perbaikannya adalah debounce (satu request per jeda ketik) dan membatalkan/mengabaikan request yang sudah tidak relevan lewat `AbortController`. Debounce saja tidak cukup, seperti terbukti di test kedua.

### 07 Mutasi aman
- Tebakan awal: karena `crypto.randomUUID()` dipanggil di dalam `mutationFn`, setiap retry memakai key baru sehingga backend menganggapnya keputusan baru dan bisa terjadi pembayaran/keputusan ganda.
- Refleksi: Menonaktifkan tombol hanya melindungi satu tab; retry, klik dari tab lain, dan request yang sudah terkirim tetap bisa terjadi, jadi keputusan harus idempoten di server (`Idempotency-Key` yang sama per niat) dan dilindungi `If-Match` untuk konflik versi.

### 08 Query key & invalidation
- Tebakan awal: `register({status:'DECLINED'})` dan `register({status:'PENDING_AUTHORITY'})` berbagi key yang sama sehingga cache menganggap keduanya data identik; setelah decline, yang berubah adalah detail klaim, register, dan My Work.
- Refleksi: `onSuccess` hanya memperbarui detail, padahal My Work dan register juga berubah; key harus memuat semua parameter (`filter`) dan invalidasi dilakukan pada prefix `['claims']` plus `['my-work']`. Bonus `miniCache` menegaskan kenapa TanStack Query ada: deduplikasi, `staleTime`, prefix per elemen, dan pembatalan saat pemakai terakhir pergi.

### 09 Action bar dari allowedActions
- Tebakan awal: front end tidak akan tahu sampai ada laporan user (atau sampai tombol yang tidak ada di kontrak dipanggil), karena aturan workflow disalin manual dan tidak ada penghubung ke `contract.ts`.
- Refleksi: Admin menaikkan limit Supervisor tanpa mengubah front end karena keputusan "boleh/tidak" dihitung server dan front end hanya merender `allowedActions`. `Record<ClaimAction, …>` membuat compiler menolak build jika ada aksi baru dari kontrak yang belum punya UI.

### 10 Empat state + error boundary
- Tebakan awal: error saat render `TimelineTab` meng-unmount seluruh tree dari root, jadi seluruh Claim File (tab bar dan Ringkasan) ikut hilang dan layar putih.
- Refleksi: Error render yang tidak ditangkap React 18 menjatuhkan seluruh aplikasi; satu error boundary per tab (dengan `key={tab}`) membatasi dampaknya ke satu panel. Request ID di pesan error menghemat waktu tim support karena satu ID itu bisa dicari langsung di log server, tanpa menebak waktu dan user.

### 11 Menulis test dialog Decline
- Tebakan awal: test yang hanya memeriksa pesan "Alasan wajib dipilih" tetap lolos walau validasi tidak menghentikan request, atau walau error tidak terhubung ke isiannya.
- Refleksi: `getByRole`/`getByLabelText` mengikat test ke perilaku yang dilihat user (dan yang dibacakan screen reader), bukan ke detail implementasi seperti nama class yang bebas berubah. Mutant `key-baru-tiap-klik` paling sulit karena satu-satunya bukti adalah header `Idempotency-Key` yang sama antar request, jadi test harus memperlambat jaringan dan mencatat request.

### 12 Uang, ID, dan tanggal
- Tebakan awal: bilangan bulat aman terbesar `Number.MAX_SAFE_INTEGER` = 9007199254740991, dan `new Date("2026-10-10")` adalah tengah malam UTC sehingga di New York (UTC−4) masih 9 Oktober.
- Refleksi: `new Date("YYYY-MM-DD")` mengubah tanggal kalender menjadi titik waktu, jadi zona waktu bisa menggesernya; tanggal kejadian harus diparse sebagai string. Perhitungan uang (total, pajak, sisa limit) sebaiknya di backend karena butuh presisi (BigInt/decimal) dan satu sumber kebenaran, sementara front end cukup memformat.

## File yang diubah (25)


### latihan/01-aksesibilitas-form/DeclineDialog.tsx

```tsx
import { useEffect, useId, useRef, useState } from 'react';
import { DECLINE_REASONS } from '@/domain/claim';
import './gaya.css';

interface Props {
  onSubmit: (value: { reason: string; note: string }) => void;
}

export function DeclineDialog({ onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const reasonId = useId();
  const noteId = useId();
  const errorId = useId();

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  const close = () => {
    dialogRef.current?.close();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason) {
      setError('Alasan wajib dipilih');
      return;
    }
    setError('');
    onSubmit({ reason, note });
    close();
  };

  return (
    <>
      <button ref={openerRef} type="button" className="btn btn-danger" onClick={() => setOpen(true)}>
        Decline
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          className="modal"
          aria-labelledby={titleId}
          onClose={() => {
            setOpen(false);
            openerRef.current?.focus();
          }}
        >
          <h2 id={titleId} className="modal-title">Decline klaim</h2>

          <form className="modal-form" onSubmit={submit}>
            <label htmlFor={reasonId}>
              Alasan
              <select
                id={reasonId}
                value={reason}
                onChange={e => setReason(e.target.value)}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? errorId : undefined}
              >
                <option value="">Pilih alasan…</option>
                {DECLINE_REASONS.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </label>
            {error && <div id={errorId} className="error">{error}</div>}

            <label htmlFor={noteId}>
              Catatan
              <input id={noteId} value={note} onChange={e => setNote(e.target.value)} />
            </label>

            <div className="modal-actions">
              <button type="button" onClick={close}>Batal</button>
              <button type="submit" className="btn btn-danger">Kirim</button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
```

### latihan/02-klinik-css/Dropdown.tsx

```tsx
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './klinik.css';

interface Props {
  label: string;
  items: string[];
  onSelect?: (item: string) => void;
}

interface Position {
  top: number;
  left: number;
}

export function Dropdown({ label, items, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPosition({ top: rect.bottom + 4, left: rect.left });
  }, [open]);

  return (
    <div className="dropdown">
      <button
        ref={buttonRef}
        type="button"
        className="cf-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open &&
        createPortal(
          <ul role="menu" className="dropdown-menu" style={{ top: position.top, left: position.left }}>
            {items.map(item => (
              <li key={item} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelect?.(item);
                    setOpen(false);
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}
```

### latihan/02-klinik-css/klinik.css

```css
/* ============ Kasus A: layout Claim File ============ */
.claim-file {
  display: grid;
  grid-template-areas:
    'header header'
    'tabs   tabs'
    'main   side';
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: var(--space-4);
  padding: var(--space-4);
}
.cf-header { grid-area: header; background: var(--color-surface); padding: var(--space-4); border-radius: var(--radius); }
.cf-title-row { display: flex; align-items: center; gap: var(--space-3); }
.cf-badge { flex: none; padding: var(--space-1) var(--space-2); border-radius: 999px; background: #fff4e5; }
.cf-meta { flex: 1 1 auto; min-width: 0; }
.cf-label { display: block; font-size: 0.75rem; color: var(--color-muted); }
.cf-policy {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: ui-monospace, monospace;
}
.cf-insured { flex: none; font-weight: 600; }

@media (max-width: 900px) {
  .claim-file {
    grid-template-areas:
      'header'
      'tabs'
      'main'
      'side';
    grid-template-columns: minmax(0, 1fr);
  }
}
.cf-tabs { grid-area: tabs; display: flex; gap: var(--space-2); }
.cf-main { grid-area: main; display: grid; gap: var(--space-4); }
.cf-side { grid-area: side; background: var(--color-surface); padding: var(--space-4); border-radius: var(--radius); }
.cf-btn { padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); font: inherit; cursor: pointer; }
.cf-btn-primary { background: var(--color-primary); color: #fff; }

/* ============ Kasus B: dropdown di dalam kartu ============ */
.card {
  background: var(--color-surface);
  border-radius: var(--radius);
  padding: var(--space-4);
  overflow: hidden;            /* untuk sudut membulat */
  transform: translateZ(0);    /* "biar animasinya mulus" */
}
.action-bar { display: flex; gap: var(--space-2); align-items: center; }
.dropdown { position: relative; }
.dropdown-menu {
  position: fixed;
  z-index: var(--z-dropdown);
  margin: var(--space-1) 0 0;
  padding: var(--space-1);
  list-style: none;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  min-width: 200px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
}
.dropdown-menu button { width: 100%; text-align: left; padding: var(--space-2); border: 0; background: none; font: inherit; cursor: pointer; }
.dropdown-menu button:hover { background: var(--color-bg); }

/* ============ Kasus C: header tabel Claims Register ============ */
.register {
  background: var(--color-surface);
  border-radius: var(--radius);
  overflow: auto;
  max-height: 360px;
}
.register table { width: 100%; border-collapse: collapse; }
.register th {
  position: sticky;
  top: 0;
  background: var(--color-surface);
  text-align: left;
}
.register th, .register td { padding: var(--space-2) var(--space-3); border-bottom: 1px solid var(--color-border); }
```

### latihan/03-ts-zod/claimApi.ts

```ts
import { z } from 'zod';
import { http } from '@/api/http';
import { CLAIM_ACTIONS, CLAIM_STATUSES, type ClaimDetail } from '@/domain/claim';

export class ClaimDataError extends Error {}

const ClaimDetailResponseSchema = z.object({
  id: z.string(),
  claimNumber: z.string(),
  policyNumber: z.string(),
  insuredName: z.string(),
  status: z.enum(CLAIM_STATUSES),
  version: z.number().int(),
  settlementAmount: z.string().regex(/^\d+$/).nullable(),
  lossDate: z.string(),
  allowedActions: z.array(z.enum(CLAIM_ACTIONS)),
  updatedBy: z.string(),
});

export async function getClaimDetail(id: string): Promise<ClaimDetail> {
  const data: unknown = await http.get<unknown>(`/api/claims/${id}`);
  const result = ClaimDetailResponseSchema.safeParse(data);
  if (!result.success) {
    const fields = result.error.issues.map(issue => issue.path.join('.')).join(', ');
    throw new ClaimDataError(`Data klaim tidak sesuai kontrak: ${fields}`);
  }
  return result.data;
}
```

### latihan/03-ts-zod/formatClaim.ts

```ts
import type { ClaimDetail } from '@/domain/claim';

export function formatSettlement(claim: ClaimDetail): string {
  if (claim.settlementAmount === null) return 'Belum ditetapkan';
  return 'Rp' + claim.settlementAmount.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function firstDocumentName(docs: { name: string }[]): string {
  return docs[0]?.name ?? '-';
}
```

### latihan/03-ts-zod/statusLabel.ts

```ts
import type { ClaimStatus } from '@/domain/claim';

export function statusLabel(s: ClaimStatus): string {
  switch (s) {
    case 'FNOL_DRAFT':
      return 'Draft FNOL';
    case 'COVERAGE_VERIFICATION':
      return 'Verifikasi coverage';
    case 'PENDING_AUTHORITY':
      return 'Menunggu authority';
    case 'SETTLEMENT_APPROVED':
      return 'Settlement disetujui';
    case 'SETTLED':
      return 'Selesai dibayar';
    case 'DECLINED':
      return 'Ditolak';
    default: {
      const unreachable: never = s;
      return unreachable;
    }
  }
}
```

### latihan/03-ts-zod/toMessage.ts

```ts
import { ApiError } from '@/api/http';

export function toMessage(err: unknown): string {
  if (err instanceof ApiError) return err.problem?.title ?? err.message;
  if (err instanceof Error) return err.message;
  return 'Terjadi kesalahan tak dikenal';
}
```

### latihan/04-klinik-bug/DocumentNotes.tsx

```tsx
import { useState } from 'react';

interface Doc {
  id: string;
  name: string;
}

export function DocumentNotes({ docs: initialDocs }: { docs: Doc[] }) {
  const [docs, setDocs] = useState(initialDocs);
  return (
    <ul>
      {docs.map(doc => (
        <li key={doc.id}>
          <span>{doc.name}</span>
          <input aria-label={`Catatan ${doc.name}`} />
          <button type="button" onClick={() => setDocs(ds => ds.filter(d => d.id !== doc.id))}>
            Hapus {doc.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
```

### latihan/04-klinik-bug/PendingBadge.tsx

```tsx
export function PendingBadge({ count }: { count: number }) {
  return <>{count > 0 && <span role="status">{count} menunggu</span>}</>;
}
```

### latihan/04-klinik-bug/SortedClaims.tsx

```tsx
import type { ClaimSummary } from '@/domain/claim';

export function SortedClaims({ claims }: { claims: ClaimSummary[] }) {
  const sorted = [...claims].sort((a, b) => a.claimNumber.localeCompare(b.claimNumber));
  return (
    <ol>
      {sorted.map(c => (
        <li key={c.id}>{c.claimNumber}</li>
      ))}
    </ol>
  );
}
```

### latihan/04-klinik-bug/uploadAll.ts

```ts
export interface UploadResult {
  succeeded: string[];
  failed: string[];
}

export async function uploadAll(
  files: { name: string }[],
  upload: (file: { name: string }) => Promise<void>,
): Promise<UploadResult> {
  const succeeded: string[] = [];
  const failed: string[] = [];
  const results = await Promise.allSettled(files.map(file => upload(file)));
  results.forEach((result, index) => {
    const file = files[index];
    if (!file) return;
    if (result.status === 'fulfilled') succeeded.push(file.name);
    else failed.push(file.name);
  });
  return { succeeded, failed };
}
```

### latihan/04-klinik-bug/useJobPolling.ts

```ts
import { useEffect, useState } from 'react';

export type JobStatus = 'RUNNING' | 'DONE';

export function useJobPolling(
  jobId: string,
  getStatus: (jobId: string) => Promise<JobStatus>,
  intervalMs: number,
): JobStatus {
  const [status, setStatus] = useState<JobStatus>('RUNNING');

  useEffect(() => {
    let stopped = false;
    const id = setInterval(async () => {
      if (stopped) return;
      const next = await getStatus(jobId);
      if (next === 'DONE') {
        stopped = true;
        clearInterval(id);
      }
      setStatus(next);
    }, intervalMs);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [jobId, getStatus, intervalMs]);

  return status;
}
```

### latihan/05-filter-url/ClaimsRegister.tsx

```tsx
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listClaims, type RegisterFilter } from '@/api/claims';
import { CLAIM_STATUSES, STATUS_LABEL, type ClaimStatus } from '@/domain/claim';

const isStatus = (v: string | null): v is ClaimStatus => !!v && CLAIM_STATUSES.some(s => s === v);

export function ClaimsRegister() {
  const [params, setParams] = useSearchParams();

  const rawStatus = params.get('status');
  const status = isStatus(rawStatus) ? rawStatus : undefined;
  const q = params.get('q') ?? '';

  const filter: RegisterFilter = { status, q: q || undefined };
  const claims = useQuery({
    queryKey: ['claims', 'register', filter],
    queryFn: ({ signal }) => listClaims(filter, signal),
  });

  const setStatus = (value: ClaimStatus | '') =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set('status', value);
      else next.delete('status');
      return next;
    });

  const setQuery = (value: string) =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set('q', value);
      else next.delete('q');
      return next;
    }, { replace: true });

  return (
    <section>
      <h1>Claims Register</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        <select aria-label="Status" value={status ?? ''} onChange={e => setStatus(e.target.value as ClaimStatus | '')}>
          <option value="">Semua status</option>
          {CLAIM_STATUSES.map(s => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <input type="search" aria-label="Cari" value={q} onChange={e => setQuery(e.target.value)} />
      </div>

      {claims.isPending && <p>Memuat…</p>}
      {claims.isError && <p role="alert">Gagal memuat klaim.</p>}
      {claims.data && (
        <ul aria-label="Daftar klaim">
          {claims.data.map(c => (
            <li key={c.id}>{c.claimNumber} — {c.insuredName} — {STATUS_LABEL[c.status]}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

### latihan/06-race-pencarian/PolicySearch.tsx

```tsx
import { useEffect, useState } from 'react';
import { searchPolicies } from '@/api/claims';
import type { PolicyRow } from '@/domain/claim';

export const DEBOUNCE_MS = 300;

export function PolicySearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<PolicyRow[]>([]);

  useEffect(() => {
    if (!q) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const id = setTimeout(() => {
      searchPolicies(q, controller.signal)
        .then(setResults)
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') return;
          throw err;
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [q]);

  return (
    <section>
      <input type="search" aria-label="Cari polis" placeholder="Nomor polis…" value={q} onChange={e => setQ(e.target.value)} />
      <ul aria-label="Hasil pencarian">
        {results.map(p => (
          <li key={p.id}>{p.policyNumber} — {p.holderName}</li>
        ))}
      </ul>
    </section>
  );
}
```

### latihan/07-mutasi-aman/GrantAuthorityButton.tsx

```tsx
import { ApiError } from '@/api/http';
import { STATUS_LABEL, type ClaimDetail } from '@/domain/claim';
import { useClaimAction } from './useClaimAction';

export function GrantAuthorityButton({ claim }: { claim: ClaimDetail }) {
  const grant = useClaimAction(claim, 'GRANT_AUTHORITY');
  const current = grant.data ?? claim;
  const apiError = grant.error instanceof ApiError ? grant.error : null;
  const conflict = apiError?.status === 409;

  return (
    <div>
      <p role="status">Status: {STATUS_LABEL[current.status]}</p>
      {conflict && (
        <div role="alert">
          {apiError.problem?.title ?? 'Klaim sudah diubah'}
          <button type="button" onClick={() => window.location.reload()}>Muat ulang</button>
        </div>
      )}
      {grant.isError && !conflict && <p role="alert">Terjadi kesalahan.</p>}
      <button type="button" disabled={grant.isPending} onClick={() => grant.mutate(undefined)}>
        {grant.isPending ? 'Memproses…' : 'Grant authority'}
      </button>
    </div>
  );
}
```

### latihan/07-mutasi-aman/useClaimAction.ts

```ts
import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { performAction } from '@/api/claims';
import type { ClaimAction, ClaimDetail } from '@/domain/claim';

export function useClaimAction(claim: ClaimDetail, action: ClaimAction) {
  const queryClient = useQueryClient();
  const idempotencyKey = useRef(crypto.randomUUID());
  return useMutation({
    mutationFn: (payload?: unknown) =>
      performAction(claim.id, action, payload, {
        ifMatch: claim.version,
        idempotencyKey: idempotencyKey.current,
      }),
    onSuccess: updated => {
      idempotencyKey.current = crypto.randomUUID();
      queryClient.setQueryData(['claims', 'detail', claim.id], updated);
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
    },
  });
}
```

### latihan/08-invalidate/DeclineQuick.tsx

```tsx
import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { performAction } from '@/api/claims';
import { claimQueries } from './queries';

export function DeclineQuick({ claimId }: { claimId: string }) {
  const queryClient = useQueryClient();
  const claim = useQuery(claimQueries.detail(claimId));
  const key = useRef(crypto.randomUUID());

  const decline = useMutation({
    mutationFn: (version: number) =>
      performAction(claimId, 'DECLINE', { reason: 'NOT_COVERED' }, { ifMatch: version, idempotencyKey: key.current }),
    onSuccess: updated => {
      key.current = crypto.randomUUID();
      queryClient.setQueryData(claimQueries.detail(claimId).queryKey, updated);
      void queryClient.invalidateQueries({ queryKey: claimQueries.all });
      void queryClient.invalidateQueries({ queryKey: ['my-work'] });
    },
  });

  if (!claim.data) return null;
  return (
    <div>
      <button type="button" disabled={decline.isPending} onClick={() => decline.mutate(claim.data.version)}>
        Decline cepat
      </button>
      {decline.isSuccess && <p>Klaim ditolak.</p>}
    </div>
  );
}
```

### latihan/08-invalidate/bonus/miniCache.ts

```ts
// BONUS: implementasikan cache server-state versi sederhana (modul bagian 9).
// Kontrak sama dengan modul: fetchQuery, subscribe, setQueryData, invalidate.

export type Key = readonly unknown[];

export interface Query<T> {
  key: Key;
  fn: (signal: AbortSignal) => Promise<T>;
  staleTime?: number;
}

interface Entry {
  key: Key;
  data?: unknown;
  updatedAt: number;
  promise?: Promise<unknown>;
  controller?: AbortController;
}

const serialize = (key: Key) => JSON.stringify(key);

let cache = new Map<string, Entry>();
let listeners = new Map<string, Set<() => void>>();
let subscribers = new Map<string, number>();

const notify = (key: Key) => {
  listeners.get(serialize(key))?.forEach(listener => listener());
};

const isPrefix = (prefix: Key, key: Key) =>
  prefix.length <= key.length && prefix.every((part, i) => part === key[i]);

/** Ambil data: pakai cache bila masih segar, bagikan request yang sedang berjalan (deduplikasi). */
export function fetchQuery<T>(query: Query<T>): Promise<T> {
  const id = serialize(query.key);
  const entry = cache.get(id);

  if (entry?.promise) return entry.promise as Promise<T>;

  if (entry && entry.data !== undefined && query.staleTime !== undefined) {
    if (Date.now() - entry.updatedAt < query.staleTime) return Promise.resolve(entry.data as T);
  }

  const controller = new AbortController();
  const target: Entry = entry ?? { key: query.key, updatedAt: 0 };
  target.key = query.key;
  target.controller = controller;
  const promise = query.fn(controller.signal).then(
    data => {
      target.data = data;
      target.updatedAt = Date.now();
      target.promise = undefined;
      target.controller = undefined;
      notify(query.key);
      return data;
    },
    error => {
      target.promise = undefined;
      target.controller = undefined;
      throw error;
    },
  );
  target.promise = promise;
  cache.set(id, target);
  return promise;
}

/** Daftarkan pemakai key. Kembalikan fungsi unsubscribe; batalkan request bila pemakai terakhir pergi. */
export function subscribe(key: Key, listener: () => void): () => void {
  const id = serialize(key);
  const set = listeners.get(id) ?? new Set();
  set.add(listener);
  listeners.set(id, set);
  subscribers.set(id, (subscribers.get(id) ?? 0) + 1);

  return () => {
    set.delete(listener);
    const remaining = (subscribers.get(id) ?? 1) - 1;
    subscribers.set(id, remaining);
    if (remaining > 0) return;
    const entry = cache.get(id);
    entry?.controller?.abort();
    entry && (entry.controller = undefined);
  };
}

/** Isi cache langsung (mis. dari jawaban mutasi) dan beri tahu subscriber. */
export function setQueryData(key: Key, data: unknown): void {
  const id = serialize(key);
  const entry = cache.get(id);
  if (entry) {
    entry.data = data;
    entry.updatedAt = Date.now();
  } else {
    cache.set(id, { key, data, updatedAt: Date.now() });
  }
  notify(key);
}

/** Tandai basi semua entry yang key-nya diawali `prefix` (dibandingkan per elemen) dan beri tahu subscriber. */
export function invalidate(prefix: Key): void {
  for (const entry of cache.values()) {
    if (isPrefix(prefix, entry.key)) {
      entry.updatedAt = 0;
      notify(entry.key);
    }
  }
}

/** Untuk test: kosongkan cache. */
export function __resetCache(): void {
  cache = new Map();
  listeners = new Map();
  subscribers = new Map();
}
```

### latihan/08-invalidate/queries.ts

```ts
import { queryOptions } from '@tanstack/react-query';
import { getClaim, getMyWork, listClaims, type RegisterFilter } from '@/api/claims';

// Query factory: satu tempat untuk key, cara mengambil, dan staleTime (modul bagian 9).
export const claimQueries = {
  all: ['claims'] as const,
  register: (filter: RegisterFilter) =>
    queryOptions({
      queryKey: [...claimQueries.all, 'register', filter],
      queryFn: ({ signal }) => listClaims(filter, signal),
      staleTime: 15_000,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...claimQueries.all, 'detail', id],
      queryFn: ({ signal }) => getClaim(id, signal),
      staleTime: 5_000,
    }),
  myWork: () =>
    queryOptions({
      queryKey: ['my-work'],
      queryFn: ({ signal }) => getMyWork(signal),
      staleTime: 30_000,
    }),
};
```

### latihan/09-allowed-actions/ActionBar.tsx

```tsx
import type { ClaimStatus } from '@/domain/claim';
import type { ClaimAction } from './contract';

export const ACTION_UI: Record<ClaimAction, { label: string }> = {
  GRANT_AUTHORITY: { label: 'Grant authority' },
  REFER_BACK: { label: 'Refer back' },
  DECLINE: { label: 'Decline' },
  REQUEST_INFO: { label: 'Minta informasi' },
};

interface Props {
  claim: { status: ClaimStatus; allowedActions: ClaimAction[] };
}

export function ActionBar({ claim }: Props) {
  return (
    <div role="toolbar" aria-label="Aksi klaim">
      {claim.allowedActions.map(a => (
        <button key={a} type="button">
          {ACTION_UI[a].label}
        </button>
      ))}
    </div>
  );
}
```

### latihan/10-reliabilitas/ClaimFile.tsx

```tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getClaim } from '@/api/claims';
import { STATUS_LABEL } from '@/domain/claim';
import { DocumentsTab } from './DocumentsTab';
import { TabErrorBoundary } from './TabErrorBoundary';
import { TimelineTab } from './TimelineTab';

const TABS = ['Ringkasan', 'Dokumen', 'Timeline'] as const;
type Tab = (typeof TABS)[number];

function SummaryTab({ claimId }: { claimId: string }) {
  const claim = useQuery({ queryKey: ['claims', 'detail', claimId], queryFn: ({ signal }) => getClaim(claimId, signal) });
  if (!claim.data) return null;
  return (
    <dl>
      <dt>Nomor klaim</dt><dd>{claim.data.claimNumber}</dd>
      <dt>Status</dt><dd>{STATUS_LABEL[claim.data.status]}</dd>
    </dl>
  );
}

export function ClaimFile({ claimId }: { claimId: string }) {
  const [tab, setTab] = useState<Tab>('Ringkasan');
  return (
    <div>
      <div role="tablist" aria-label="Claim File">
        {TABS.map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab}>
        <TabErrorBoundary key={tab} name={tab}>
          {tab === 'Ringkasan' && <SummaryTab claimId={claimId} />}
          {tab === 'Dokumen' && <DocumentsTab claimId={claimId} />}
          {tab === 'Timeline' && <TimelineTab claimId={claimId} />}
        </TabErrorBoundary>
      </div>
    </div>
  );
}
```

### latihan/10-reliabilitas/DocumentsTab.tsx

```tsx
import { useQuery } from '@tanstack/react-query';
import { getDocuments } from '@/api/claims';
import { ApiError } from '@/api/http';

export function DocumentsTab({ claimId }: { claimId: string }) {
  const docs = useQuery({ queryKey: ['claims', 'documents', claimId], queryFn: ({ signal }) => getDocuments(claimId, signal) });

  if (docs.isPending) return <p>Memuat…</p>;

  if (docs.isError) {
    const requestId = docs.error instanceof ApiError ? docs.error.requestId : '-';
    return (
      <div role="alert">
        Gagal memuat dokumen. {docs.error.message} (request ID: {requestId})
      </div>
    );
  }

  if (docs.data.length === 0) return <p>Belum ada dokumen</p>;

  return (
    <ul>
      {docs.data.map(d => (
        <li key={d.id}>{d.name}</li>
      ))}
    </ul>
  );
}
```

### latihan/10-reliabilitas/TabErrorBoundary.tsx

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  name: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
  errorId: string;
}

export class TabErrorBoundary extends Component<Props, State> {
  state: State = { error: null, errorId: '' };

  static getDerivedStateFromError(error: Error): State {
    return { error, errorId: crypto.randomUUID().slice(0, 8) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[TabErrorBoundary:${this.props.name}]`, error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          {this.props.name} gagal dimuat. Kode error: {this.state.errorId}
          <button type="button" onClick={() => this.setState({ error: null, errorId: '' })}>
            Coba lagi
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

### latihan/11-menulis-test/DeclineDialog.test.tsx

```tsx
// TUGASMU: tulis test di file ini (minimal 4). Lihat README.
// Test-mu dianggap benar jika LULUS pada DeclineDialog.tsx dan GAGAL pada setiap komponen di folder mutants/.
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/mocks/server';
import { db } from '@/mocks/handlers';
import { claimFixture } from '@/mocks/fixtures';
import { renderWithProviders } from '@/test/render';
import { DeclineDialog } from '@target-11'; // = ./DeclineDialog.tsx, atau mutant saat pemeriksaan

// Mencatat setiap POST yang benar-benar dikirim ke server (header ikut dicatat).
let posts: { key: string | null; ifMatch: string | null }[];
beforeEach(() => {
  posts = [];
  server.events.on('request:start', ({ request }) => {
    if (request.method === 'POST') posts.push({ key: request.headers.get('Idempotency-Key'), ifMatch: request.headers.get('If-Match') });
  });
});
afterEach(() => server.events.removeAllListeners());

const ACTION_URL = '/api/claims/:id/actions/decline';

async function setup(claim = claimFixture()) {
  const { user } = renderWithProviders(<DeclineDialog claim={claim} />);
  return { user };
}

describe('Latihan 11: DeclineDialog', () => {
  it('alasan wajib: pesan error terhubung ke isian Alasan dan TIDAK ada request yang terkirim', async () => {
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const reason = screen.getByLabelText('Alasan');
    expect(reason).toHaveAttribute('aria-invalid', 'true');
    expect(reason).toHaveAccessibleDescription('Alasan wajib dipilih');

    await new Promise(r => setTimeout(r, 50));
    expect(posts).toHaveLength(0);
  });

  it('422 dari server: pesan error tampil di isian yang bersangkutan', async () => {
    server.use(
      http.post(ACTION_URL, () =>
        HttpResponse.json(
          { title: 'Data tidak valid', errors: [{ field: 'note', message: 'Catatan minimal 10 karakter' }] },
          { status: 422 },
        ),
      ),
    );
    const { user } = await setup();
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.type(screen.getByLabelText('Catatan'), 'pendek');
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const note = screen.getByLabelText('Catatan');
    await waitFor(() => expect(note).toHaveAccessibleDescription('Catatan minimal 10 karakter'));
    expect(note).toHaveAttribute('aria-invalid', 'true');
    expect(posts).toHaveLength(1);
  });

  it('409 dari server: banner "Klaim sudah diubah"', async () => {
    const { user } = await setup(claimFixture({ version: 6 }));
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Klaim sudah diubah');
    expect(posts).toHaveLength(1);
  });

  it('klik ganda pada Kirim: hanya satu request dengan satu Idempotency-Key', async () => {
    server.use(http.post(ACTION_URL, async () => { await delay(150); }));
    const { user } = await setup();
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.dblClick(screen.getByRole('button', { name: 'Kirim' }));

    await waitFor(() => expect(db.transactions).toHaveLength(1));
    expect(posts).toHaveLength(1);
    expect(posts[0]!.key).toBeTruthy();
    expect(posts[0]!.ifMatch).toBe('"7"');
  });
});
```

### latihan/12-uang-tanggal/formatters.ts

```ts
export function formatRupiah(amount: string): string {
  if (!/^\d+$/.test(amount)) throw new Error(`Nominal tidak valid: ${amount}`);
  return 'Rp' + amount.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function toClaimId(raw: unknown): string {
  if (typeof raw === 'string' && /^\d+$/.test(raw)) return raw;
  throw new TypeError('ID klaim harus berupa string angka');
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

// lossDate = tanggal kalender dari backend, mis. "2026-10-10"
export function formatLossDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) throw new Error(`Tanggal tidak valid: ${iso}`);
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
```
