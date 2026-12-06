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
