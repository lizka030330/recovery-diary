import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { authErrorMessage } from './errors';

/**
 * Вхід через Google. Спершу спливне вікно; якщо браузер його блокує
 * (буває у встановленому PWA на iOS) — перехід на сторінку Google і назад.
 * Реєстрація і вхід через Google — одна дія: обліковий запис створюється автоматично.
 */
export function GoogleButton({
  onError,
  label = 'Продовжити з Google',
}: {
  onError: (msg: string | null) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    onError(null);
    setBusy(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, provider);
        return;
      }
      onError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="google primary" onClick={signIn} disabled={busy}>
      <span className="g-badge" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 48 48">
          <path
            fill="#FFC107"
            d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
          />
          <path
            fill="#FF3D00"
            d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
          />
          <path
            fill="#4CAF50"
            d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
          />
          <path
            fill="#1976D2"
            d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"
          />
        </svg>
      </span>
      {busy ? 'Відкриваємо Google…' : label}
    </button>
  );
}
