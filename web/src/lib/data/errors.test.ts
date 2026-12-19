import { afterEach, describe, expect, it, vi } from 'vitest';
import { FirebaseError } from 'firebase/app';
import { OFFLINE_TEXT, runWrite, saveErrorText, SaveError, TIMEOUT_TEXT } from './errors';

afterEach(() => vi.unstubAllGlobals());

describe('Шар даних: помилки запису', () => {
  it('коди Firestore перекладено українською', () => {
    expect(saveErrorText(new FirebaseError('permission-denied', 'x'))).toMatch(/Немає доступу/);
    expect(saveErrorText(new FirebaseError('unavailable', 'x'))).toBe(TIMEOUT_TEXT);
    expect(saveErrorText(new Error('boom'))).toBe('Щось пішло не так. Спробуй ще раз.');
  });

  it('без інтернету запис не починається', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const write = vi.fn(async () => 1);
    await expect(runWrite(write)).rejects.toThrow(OFFLINE_TEXT);
    expect(write).not.toHaveBeenCalled();
  });

  it('якщо сервер мовчить — зрозуміла помилка після таймауту', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    await expect(runWrite(() => new Promise(() => {}), 20)).rejects.toThrow(TIMEOUT_TEXT);
  });

  it('успішний запис повертає результат, помилка стає SaveError', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    await expect(runWrite(async () => 'ok')).resolves.toBe('ok');
    await expect(runWrite(async () => Promise.reject(new FirebaseError('permission-denied', 'x')))).rejects.toBeInstanceOf(
      SaveError,
    );
  });
});
