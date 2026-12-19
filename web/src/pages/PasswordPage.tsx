import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useAuth } from '../app/auth';
import { PasswordInput } from '../features/auth/PasswordInput';
import { validatePasswordChange } from '../features/auth/validation';
import { authErrorMessage } from '../features/auth/errors';
import { usePageTitle } from '../lib/usePageTitle';

/** Зміна пароля для тих, хто входить поштою. Firebase вимагає підтвердити поточний пароль. */
export function PasswordPage() {
  usePageTitle('Зміна пароля');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validatePasswordChange(current, next, confirm);
    setError(problem);
    if (problem || !user?.email) return;
    setBusy(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
      await updatePassword(user, next);
      setDone(true);
    } catch (err) {
      const code = (err as { code?: string }).code;
      setError(
        code === 'auth/invalid-credential' || code === 'auth/wrong-password'
          ? 'Поточний пароль неправильний.'
          : authErrorMessage(err),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="stack">
      <button className="link back" onClick={() => navigate('/more')}>
        ← Ще
      </button>
      <h1>Зміна пароля</h1>
      {done ? (
        <>
          <p role="status">Готово! Пароль змінено.</p>
          <button className="primary" onClick={() => navigate('/more')}>
            Повернутися
          </button>
        </>
      ) : (
        <form className="stack" onSubmit={submit} noValidate>
          <PasswordInput
            label="Поточний пароль"
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
          />
          <PasswordInput
            label="Новий пароль (щонайменше 8 символів)"
            value={next}
            onChange={setNext}
            autoComplete="new-password"
          />
          <PasswordInput
            label="Повтори новий пароль"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? 'Зберігаю…' : 'Змінити пароль'}
          </button>
          <button type="button" className="link-button" onClick={() => navigate('/reset-password')}>
            Не пам’ятаю поточний пароль
          </button>
        </form>
      )}
    </section>
  );
}
