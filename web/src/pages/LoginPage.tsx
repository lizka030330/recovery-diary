import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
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
  // Пошта й пароль ховаються за кнопкою «Увійти з email», як у прототипі. Якщо прийшли з адресою (після скидання пароля) — форма одразу відкрита.
  const [showEmail, setShowEmail] = useState(Boolean((location.state as { email?: string } | null)?.email));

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
      <main className="screen narrow auth login">
        <h1 className="sr-only">Вхід</h1>
        <div className="hero">
          <div className="glow" aria-hidden="true" />
          <svg
            className="path"
            width="300"
            height="64"
            viewBox="0 0 300 120"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M10 100 C60 100 70 60 120 60 S190 30 230 30 S280 10 290 10"
              fill="none"
              stroke="var(--mint)"
              strokeWidth="3"
              strokeDasharray="2 8"
              strokeLinecap="round"
            />
            <circle cx="10" cy="100" r="6" fill="var(--mint)" />
            <circle cx="120" cy="60" r="6" fill="var(--mint)" />
            <circle cx="230" cy="30" r="6" fill="var(--mint)" opacity=".6" />
            <circle cx="290" cy="10" r="6" fill="#F7F5F0" opacity=".5" />
          </svg>
          <img src="/icons/icon-192.png" alt="" width={88} height={88} />
          <div className="brand" aria-hidden="true">
            Р5
          </div>
          <div className="tagline">Реабілітація · Рух · Ресурс · Разом · Результат</div>
        </div>
        <p className="hero-lead">Твій щоденник домашньої реабілітації: вправи, самопочуття і шлях до результату</p>
        {error && !showEmail && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <GoogleButton onError={setError} label="Увійти через Google" />
        {!showEmail && (
          <button type="button" onClick={() => setShowEmail(true)}>
            Увійти з email
          </button>
        )}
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
        {showEmail && (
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
        )}
        <p className="center-text">
          Немає облікового запису?{' '}
          <Link to="/register" state={location.state}>
            Зареєструватися
          </Link>
        </p>
      </main>
    </RedirectIfSignedIn>
  );
}
