import { NavLink, Outlet } from 'react-router';

/** Іконки вкладок з прототипу v2 (контур 2.2 px). */
const TABS = [
  { to: '/', label: 'Головна', end: true, d: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { to: '/exercises', label: 'Вправи', d: 'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12' },
  { to: '/progress', label: 'Прогрес', d: 'M4 19h16M7 16l4-5 3 3 5-7' },
  { to: '/more', label: 'Ще', d: 'M5 12h.01M12 12h.01M19 12h.01' },
];

/** Каркас основних екранів: вміст + нижнє меню. */
export function Layout() {
  return (
    <div className="app">
      <main className="screen">
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Головне меню">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
            <span className="pill" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={t.d} />
              </svg>
            </span>
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
