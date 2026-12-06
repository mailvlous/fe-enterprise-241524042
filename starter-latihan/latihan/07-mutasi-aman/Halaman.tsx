import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getClaim } from '@/api/claims';
import { db, resetDb } from '@/mocks/handlers';
import { GrantAuthorityButton } from './GrantAuthorityButton';

// npm run dev → /latihan/07. Coba: Slow 3G + klik berkali-kali; "Offline" lalu klik dan coba lagi;
// atau tekan "Simulasikan supervisor lain" sebelum klik Grant.
export default function Halaman() {
  const queryClient = useQueryClient();
  const claim = useQuery({ queryKey: ['claims', 'detail', 'c-1'], queryFn: ({ signal }) => getClaim('c-1', signal) });

  const simulateOtherUser = () => {
    const c = db.claims.get('c-1');
    if (c) db.claims.set('c-1', { ...c, version: c.version + 1, updatedBy: 'Supervisor lain (Dian)' });
  };
  const reset = () => {
    resetDb();
    void queryClient.invalidateQueries();
  };

  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1>Claim File CLM-2026-000001</h1>
      {claim.data && (
        <>
          <p>Versi yang sedang dilihat: {claim.data.version} · transaksi tercatat di server: {db.transactions.length}</p>
          <GrantAuthorityButton key={claim.data.version} claim={claim.data} />
        </>
      )}
      <hr />
      <button type="button" onClick={simulateOtherUser}>Simulasikan: supervisor lain mengubah klaim ini</button>{' '}
      <button type="button" onClick={reset}>Reset data</button>
    </main>
  );
}
