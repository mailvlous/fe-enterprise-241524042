// MUTANT (sengaja salah): tombol tidak terkunci dan setiap klik membuat Idempotency-Key baru
// Test yang baik harus GAGAL pada komponen ini. Jangan dibuka sebelum kamu selesai menulis test.
import { useId, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { performAction } from '@/api/claims';
import { ApiError } from '@/api/http';
import { DECLINE_REASONS, type ClaimDetail } from '@/domain/claim';

export function DeclineDialog({ claim }: { claim: ClaimDetail }) {
  const idempotencyKey = useRef(crypto.randomUUID());
  const [clientError, setClientError] = useState('');
  const ids = { title: useId(), reason: useId(), reasonErr: useId(), note: useId(), noteErr: useId() };

  const decline = useMutation({
    mutationFn: (payload: { reason: string; note: string }) =>
      performAction(claim.id, 'DECLINE', payload, { ifMatch: claim.version, idempotencyKey: crypto.randomUUID() }),
    onSuccess: () => {
      idempotencyKey.current = crypto.randomUUID();
    },
  });

  const apiError = decline.error instanceof ApiError ? decline.error : null;
  const fieldErrors: Record<string, string> = {};
  if (apiError?.status === 422) for (const e of apiError.problem?.errors ?? []) fieldErrors[e.field] = e.message;
  const reasonError = clientError || fieldErrors.reason;
  const noteError = fieldErrors.note;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const reason = String(data.get('reason') ?? '');
    const note = String(data.get('note') ?? '');
    if (!reason) {
      setClientError('Alasan wajib dipilih');
      return;
    }
    setClientError('');
    decline.mutate({ reason, note });
  };

  return (
    <form aria-labelledby={ids.title} onSubmit={onSubmit} noValidate>
      <h2 id={ids.title}>Decline klaim {claim.claimNumber}</h2>

      {apiError?.status === 409 && (
        <div role="alert">
          <strong>{apiError.problem?.title ?? 'Klaim sudah diubah'}</strong> {apiError.problem?.detail}
        </div>
      )}
      {decline.isError && apiError?.status !== 409 && apiError?.status !== 422 && (
        <div role="alert">Gagal mengirim. Coba lagi.</div>
      )}
      {decline.isSuccess && <p role="status">Klaim ditolak.</p>}

      <label htmlFor={ids.reason}>Alasan</label>
      <select id={ids.reason} name="reason" defaultValue="" aria-invalid={reasonError ? true : undefined} aria-describedby={reasonError ? ids.reasonErr : undefined}>
        <option value="">Pilih alasan…</option>
        {DECLINE_REASONS.map(r => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </select>
      {reasonError && <p id={ids.reasonErr}>{reasonError}</p>}

      <label htmlFor={ids.note}>Catatan</label>
      <input id={ids.note} name="note" aria-invalid={noteError ? true : undefined} aria-describedby={noteError ? ids.noteErr : undefined} />
      {noteError && <p id={ids.noteErr}>{noteError}</p>}

      <button type="submit">
        {decline.isPending ? 'Mengirim…' : 'Kirim'}
      </button>
    </form>
  );
}
