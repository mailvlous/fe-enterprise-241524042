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
