import { NavLink, Outlet } from 'react-router';

const TABS = [
  { to: '/', label: 'Головна', end: true },
  { to: '/exercises', label: 'Вправи' },
  { to: '/progress', label: 'Прогрес' },
  { to: '/more', label: 'Ще' },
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
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
