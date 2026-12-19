import { useInstall } from './install';

/** Картка «Встановити застосунок» у розділі «Ще» (ФВ-19). Ховається, якщо вже встановлено. */
export function InstallCard() {
  const { mode, install } = useInstall();
  if (mode === 'installed') return null;
  return (
    <div className="card stack-sm">
      <div className="muted">Встановити Р5</div>
      {mode === 'prompt' && (
        <>
          <p>Додай Р5 на головний екран, щоб відкривати його як звичайний застосунок.</p>
          <button className="primary" onClick={() => void install()}>
            Встановити
          </button>
        </>
      )}
      {mode === 'ios' && (
        <p>
          У Safari натисни <b>Поділитися</b> (квадрат зі стрілкою вгору), потім <b>«На початковий екран»</b> і{' '}
          <b>«Додати»</b>.
        </p>
      )}
      {mode === 'manual' && (
        <p>
          Відкрий меню браузера і вибери <b>«Встановити застосунок»</b> або <b>«Додати на головний екран»</b>. У Safari
          на Mac: <b>Файл → Додати в Dock</b>.
        </p>
      )}
    </div>
  );
}
