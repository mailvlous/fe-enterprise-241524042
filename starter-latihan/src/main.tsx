import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IndexLatihan } from './IndexLatihan';
import './styles/tokens.css';

const Latihan01 = lazy(() => import('../latihan/01-aksesibilitas-form/Halaman'));
const Latihan02 = lazy(() => import('../latihan/02-klinik-css/KlinikCss'));
const Latihan06 = lazy(() => import('../latihan/06-race-pencarian/Halaman'));
const Latihan07 = lazy(() => import('../latihan/07-mutasi-aman/Halaman'));

const router = createBrowserRouter([
  { path: '/', element: <IndexLatihan /> },
  { path: '/latihan/01', element: <Latihan01 /> },
  { path: '/latihan/02', element: <Latihan02 /> },
  { path: '/latihan/06', element: <Latihan06 /> },
  { path: '/latihan/07', element: <Latihan07 /> },
]);

const queryClient = new QueryClient();

async function start() {
  // API palsu (MSW) di browser: tidak perlu backend untuk latihan.
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<p>Memuat…</p>}>
          <RouterProvider router={router} />
        </Suspense>
      </QueryClientProvider>
    </StrictMode>,
  );
}
void start();
