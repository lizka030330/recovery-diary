import { useNavigate } from 'react-router';
import { DATA_TABLE, NOT_COLLECTED } from '../features/consent/texts';
import { usePageTitle } from '../lib/usePageTitle';

/** «Як ми використовуємо дані» — відкривається з екрана згоди і з розділу «Ще». */
export function PrivacyPage() {
  usePageTitle('Як ми використовуємо дані');
  const navigate = useNavigate();
  return (
    <main className="screen privacy">
      <button className="link back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <h1>Як ми використовуємо дані</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Що</th>
              <th>Навіщо</th>
              <th>Хто бачить</th>
            </tr>
          </thead>
          <tbody>
            {DATA_TABLE.map((r) => (
              <tr key={r.what}>
                <td>{r.what}</td>
                <td>{r.why}</td>
                <td>{r.who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{NOT_COLLECTED}</p>
      <p className="muted">
        Дані зберігаються в Google Firebase (Європа). Видалити обліковий запис і всі дані можна в розділі «Ще».
      </p>
    </main>
  );
}
