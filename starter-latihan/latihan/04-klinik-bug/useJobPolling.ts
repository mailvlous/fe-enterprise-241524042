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
