import '@testing-library/jest-dom/vitest';

// Variabel milik runner (mis. TARGET_11 untuk mode mutasi) tidak boleh terlihat oleh kode test.
delete process.env.TARGET_11;
delete process.env.LATIHAN_DIR;
delete process.env.INCLUDE_BONUS;
import { transferableAbortController } from 'node:util';
import { cleanup } from '@testing-library/react';
import { server } from '@/mocks/server';
import { resetDb } from '@/mocks/handlers';

// jsdom belum mengimplementasikan <dialog>.showModal()/close()
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.show = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// Di Node 24, fetch() menolak AbortSignal milik jsdom ("Expected signal to be an instance of AbortSignal").
// Pakai AbortController/AbortSignal asli Node supaya `fetch(url, { signal })` dan TanStack Query bekerja.
const signalAccepted = (() => {
  try {
    new Request('http://localhost', { signal: new AbortController().signal });
    return true;
  } catch {
    return false;
  }
})();
if (!signalAccepted) {
  const controller = transferableAbortController();
  globalThis.AbortController = controller.constructor as typeof AbortController;
  globalThis.AbortSignal = controller.signal.constructor as typeof AbortSignal;
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => resetDb());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
