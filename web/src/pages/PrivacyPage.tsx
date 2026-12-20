import { useNavigate } from 'react-router';
import { DATA_TABLE, NOT_COLLECTED } from '../features/consent/texts';
import { usePageTitle } from '../lib/usePageTitle';

/** «Як ми використовуємо дані» — відкривається з екрана згоди і з розділу «Ще». */
export function PrivacyPage() {
  usePageTitle('Як ми використовуємо дані');
  const navigate = useNavigate();
  return (
    <main className="screen privacy">
      <header className="page-head">
        <button type="button" className="back-arrow" aria-label="Назад" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path
              d="M15 5l-7 7 7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1>Як ми використовуємо дані</h1>
      </header>
      <ul className="privacy-list">
        {DATA_TABLE.map((r) => (
          <li key={r.what} className="card">
            <h2>{r.what}</h2>
            <p>
              <span className="caps">Навіщо</span>
              {r.why}
            </p>
            <p>
              <span className="caps">Хто бачить</span>
              {r.who}
            </p>
          </li>
        ))}
      </ul>
      <p className="note-card">{NOT_COLLECTED}</p>
      <p className="muted">
        Дані зберігаються в Google Firebase (Європа). Видалити обліковий запис і всі дані можна в розділі «Ще».
      </p>
    </main>
  );
}
