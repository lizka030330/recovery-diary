import { useRegisterSW } from 'virtual:pwa-register/react';

const CHECK_EVERY_MS = 60 * 60 * 1000;

/** «Є нова версія — оновити». Перевіряє оновлення раз на годину, поки застосунок відкритий. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => void registration.update(), CHECK_EVERY_MS);
    },
  });

  if (!needRefresh) return null;
  return (
    <div className="sys-banner update" role="status">
      <span>Є нова версія застосунку.</span>
      <span className="sys-actions">
        <button className="link-button light" onClick={() => setNeedRefresh(false)}>
          Пізніше
        </button>
        <button className="sys-primary" onClick={() => void updateServiceWorker(true)}>
          Оновити
        </button>
      </span>
    </div>
  );
}
