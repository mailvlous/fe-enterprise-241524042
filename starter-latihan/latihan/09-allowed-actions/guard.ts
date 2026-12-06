// JANGAN UBAH FILE INI. Penjaga compiler untuk latihan 09.
// Jika ACTION_UI benar-benar Record<ClaimAction, …>, objek di bawah (tanpa REQUEST_INFO) DITOLAK compiler,
// sehingga @ts-expect-error terpenuhi. Jika tidak, tsc melaporkan "Unused '@ts-expect-error' directive".
import { ACTION_UI } from './ActionBar';

// @ts-expect-error aksi dari kontrak yang tidak punya UI harus menjadi error kompilasi
export const tanpaRequestInfo: typeof ACTION_UI = {
  GRANT_AUTHORITY: { label: 'Grant authority' },
  REFER_BACK: { label: 'Refer back' },
  DECLINE: { label: 'Decline' },
};
