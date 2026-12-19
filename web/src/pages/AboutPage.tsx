import { useNavigate } from 'react-router';
import { DISCLAIMER } from '../features/consent/texts';
import { usePageTitle } from '../lib/usePageTitle';

/** «Про застосунок»: що таке Р5, нагадування, що це не медичний виріб, версія. */
export function AboutPage() {
  usePageTitle('Про застосунок');
  const navigate = useNavigate();
  return (
    <section className="stack about">
      <button className="link back" onClick={() => navigate('/more')}>
        ← Ще
      </button>
      <img src="/icons/icon-192.png" alt="" width={72} height={72} className="auth-logo" />
      <h1>Р5</h1>
      <p className="lead">Реабілітація · Рух · Ресурс · Разом · Результат</p>
      <div className="card">
        <p>
          Щоденник домашньої реабілітації: твої вправи від реабілітолога, щоденний чек-ін самопочуття, «Рівень
          готовності» і звіт, яким можна поділитися зі спеціалістом або близькими.
        </p>
      </div>
      <div className="card warn" role="note">
        <h2>Це не медичний застосунок</h2>
        {DISCLAIMER.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <p className="muted small">
        Версія {__APP_VERSION__} · {__BUILD_DATE__}
      </p>
    </section>
  );
}
