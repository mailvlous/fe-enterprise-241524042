import { ApiError } from '@/api/http';

export function toMessage(err: unknown): string {
  if (err instanceof ApiError) return err.problem?.title ?? err.message;
  if (err instanceof Error) return err.message;
  return 'Terjadi kesalahan tak dikenal';
}
