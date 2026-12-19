import { useState } from 'react';
import { Link } from 'react-router';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../app/auth';
import { formatPhone } from '../features/auth/phone';
import { InstallCard } from '../features/pwa/InstallCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { setTheme, THEME_LABELS, useTheme, type ThemeChoice } from '../features/theme/theme';
import { usePageTitle } from '../lib/usePageTitle';

const THEMES = Object.keys(THEME_LABELS) as ThemeChoice[];

/** «Ще»: обліковий запис, вигляд, застосунок, вихід. */
export function MorePage() {
  usePageTitle('Ще');
  const { user } = useAuth();
  const theme = useTheme();
  const [askLogout, setAskLogout] = useState(false);

  const via = (id: string) => user?.providerData.some((p) => p.providerId === id);
  const method = via('google.com')
    ? 'Вхід через Google'
    : via('phone')
      ? 'Вхід за номером телефону'
      : 'Вхід через пошту і пароль';
  const hasPassword = via('password');

  return (
    <section className="stack more">
      <h1>Ще</h1>

      <h2 className="section-title">Обліковий запис</h2>
      <div className="card">
        <div className="account">{user?.email ?? (user?.phoneNumber && formatPhone(user.phoneNumber))}</div>
        <div className="muted small">{method}</div>
      </div>
      {hasPassword && (
        <Link to="/more/password" className="row-link">
          Змінити пароль <span aria-hidden="true">›</span>
        </Link>
      )}

      <h2 className="section-title" id="theme-title">
        Вигляд
      </h2>
      <div className="segmented" role="radiogroup" aria-labelledby="theme-title">
        {THEMES.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={theme === t}
            className={theme === t ? 'on' : ''}
            onClick={() => setTheme(t)}
          >
            {THEME_LABELS[t]}
          </button>
        ))}
      </div>

      <h2 className="section-title">Застосунок</h2>
      <InstallCard />
      <Link to="/more/about" className="row-link">
        Про застосунок <span aria-hidden="true">›</span>
      </Link>
      <Link to="/privacy" className="row-link">
        Як ми використовуємо дані <span aria-hidden="true">›</span>
      </Link>
      <p className="placeholder">[Посилання для реабілітолога і близьких · Нагадування · Видалити мої дані]</p>

      <button className="danger-outline" onClick={() => setAskLogout(true)}>
        Вийти
      </button>
      <ConfirmDialog
        open={askLogout}
        title="Точно вийти?"
        confirmLabel="Вийти"
        danger
        onCancel={() => setAskLogout(false)}
        onConfirm={() => {
          setAskLogout(false);
          void signOut(auth);
        }}
      >
        <p>Твої дані збережені. Щоб повернутися, просто увійди знову.</p>
      </ConfirmDialog>
    </section>
  );
}
