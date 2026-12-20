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

function Chevron() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--muted)"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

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

      <div className="profile-card">
        <strong>{user?.email ?? (user?.phoneNumber && formatPhone(user.phoneNumber))}</strong>
        <span className="muted small">{method}</span>
      </div>
      {hasPassword && (
        <nav className="menu-list" aria-label="Обліковий запис">
          <Link to="/more/password">
            <span>Змінити пароль</span>
            <Chevron />
          </Link>
        </nav>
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
      <nav className="menu-list" aria-label="Застосунок">
        <Link to="/privacy">
          <span>
            Конфіденційність
            <span className="sub">Як ми використовуємо дані</span>
          </span>
          <Chevron />
        </Link>
        <Link to="/more/about">
          <span>
            Про застосунок
            <span className="sub">Версія, дисклеймер</span>
          </span>
          <Chevron />
        </Link>
      </nav>
      <p className="placeholder">[Посилання для реабілітолога і близьких · Нагадування · Видалити мої дані]</p>

      <button className="logout" onClick={() => setAskLogout(true)}>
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
