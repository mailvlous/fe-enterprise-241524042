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
