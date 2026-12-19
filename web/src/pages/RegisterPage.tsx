import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthShell } from '../features/auth/AuthShell';
import { EmailInput } from '../features/auth/EmailInput';
import { PasswordInput } from '../features/auth/PasswordInput';
import { GoogleButton } from '../features/auth/GoogleButton';
import { RedirectIfSignedIn } from '../features/auth/RedirectIfSignedIn';
import { authErrorMessage } from '../features/auth/errors';
import { PASSWORD_MIN, validateRegistration } from '../features/auth/validation';
import { usePageTitle } from '../lib/usePageTitle';

/** Реєстрація (ФВ-01). Після неї — екран згоди (ФВ-02). */
export function RegisterPage() {
  usePageTitle('Реєстрація');
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = validateRegistration(email, password, confirm);
    if (invalid) return setError(invalid);
    setError(null);
    setBusy(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <RedirectIfSignedIn>
      <AuthShell title="Реєстрація" subtitle="Потрібні лише пошта і пароль. Ім’я, діагнози чи документи не потрібні.">
        <GoogleButton onError={setError} />
        <Link to="/phone" className="button phone">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="6" y="2" width="12" height="20" rx="2.5" />
            <path d="M11 18h2" />
          </svg>
          Увійти за номером телефону
        </Link>
        <div className="divider">або</div>
        <form onSubmit={submit} className="stack" noValidate>
          <EmailInput value={email} onChange={setEmail} />
          <PasswordInput
            label={`Пароль (щонайменше ${PASSWORD_MIN} символів)`}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
          />
          <PasswordInput label="Повтори пароль" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary" disabled={busy || !email || !password || !confirm}>
            {busy ? 'Створюємо…' : 'Зареєструватися'}
          </button>
        </form>
        <p className="center-text">
          Вже є обліковий запис?{' '}
          <Link to="/login" state={location.state}>
            Увійти
          </Link>
        </p>
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
