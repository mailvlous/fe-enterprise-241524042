import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
// LATIHAN_DIR dipakai skrip verifikasi (salinan latihan + solusi); TARGET_11 untuk mode mutasi latihan 11.
const latihanDir = path.resolve(root, process.env.LATIHAN_DIR ?? 'latihan');
const target11 = process.env.TARGET_11 ?? 'DeclineDialog';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@target-11': path.join(latihanDir, '11-menulis-test', `${target11}.tsx`),
      '@': path.join(root, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [path.join(root, 'src/test/setup.ts')],
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', ...(process.env.INCLUDE_BONUS ? [] : ['**/*.bonus.test.*'])],
    testTimeout: 10_000,
  },
});
