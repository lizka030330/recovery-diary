import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthShell } from '../features/auth/AuthShell';
import { EmailInput } from '../features/auth/EmailInput';
import { authErrorMessage } from '../features/auth/errors';
import { isEmail } from '../features/auth/validation';
import { usePageTitle } from '../lib/usePageTitle';

/** Відновлення пароля: лист із посиланням від Firebase. */
export function ResetPasswordPage() {
  usePageTitle('Відновлення пароля');
  const location = useLocation();
  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('Перевір адресу пошти — схоже, в ній помилка.');
    setError(null);
    setBusy(true);
    try {
      auth.languageCode = 'uk';
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err) {
      // Не розкриваємо, чи існує обліковий запис із цією поштою
      const code = (err as { code?: string }).code;
      if (code === 'auth/user-not-found') setSent(true);
      else setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Новий пароль">
      {sent ? (
        <>
          <p>
            Якщо обліковий запис з поштою <b>{email.trim()}</b> існує, ми надіслали на неї лист із посиланням для нового
            пароля. Перевір також папку «Спам».
          </p>
          <Link to="/login" className="button primary">
            Повернутися до входу
          </Link>
        </>
      ) : (
        <form onSubmit={submit} className="stack" noValidate>
          <p className="muted">Введи пошту, з якою реєструвався обліковий запис, і ми надішлемо посилання.</p>
          <EmailInput value={email} onChange={setEmail} />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary" disabled={busy || !email}>
            {busy ? 'Надсилаємо…' : 'Надіслати посилання'}
          </button>
          <Link to="/login" className="small-link">
            Назад до входу
          </Link>
        </form>
      )}
    </AuthShell>
  );
}
