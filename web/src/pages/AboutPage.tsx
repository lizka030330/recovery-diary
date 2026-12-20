import { PageHeader } from '../components/PageHeader';
import { DISCLAIMER } from '../features/consent/texts';
import { usePageTitle } from '../lib/usePageTitle';

/** «Про застосунок»: що таке Р5, нагадування, що це не медичний виріб, версія. */
export function AboutPage() {
  usePageTitle('Про застосунок');
  return (
    <section className="stack about">
      <PageHeader back="/more" backLabel="Назад до «Ще»">
        Про застосунок
      </PageHeader>
      <div className="card">
        <h2>Р5 · Щоденник відновлення</h2>
        <p className="muted small">Реабілітація · Рух · Ресурс · Разом · Результат</p>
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
