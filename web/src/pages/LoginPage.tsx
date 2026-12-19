import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthShell } from '../features/auth/AuthShell';
import { EmailInput } from '../features/auth/EmailInput';
import { PasswordInput } from '../features/auth/PasswordInput';
import { GoogleButton } from '../features/auth/GoogleButton';
import { RedirectIfSignedIn } from '../features/auth/RedirectIfSignedIn';
import { authErrorMessage } from '../features/auth/errors';
import { usePageTitle } from '../lib/usePageTitle';

/** Вхід (ФВ-01): пошта і пароль або Google. */
export function LoginPage() {
  usePageTitle('Вхід');
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <RedirectIfSignedIn>
      <AuthShell title="Вхід" subtitle="Щоденник домашньої реабілітації">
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
          <PasswordInput label="Пароль" value={password} onChange={setPassword} autoComplete="current-password" />
          <Link to="/reset-password" state={{ email }} className="small-link">
            Не пам’ятаю пароль
          </Link>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary" disabled={busy || !email || !password}>
            {busy ? 'Входимо…' : 'Увійти'}
          </button>
        </form>
        <p className="center-text">
          Немає облікового запису?{' '}
          <Link to="/register" state={location.state}>
            Зареєструватися
          </Link>
        </p>
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
