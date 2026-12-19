import { useOnline } from './useOnline';

/**
 * Плашка «Немає інтернету». Робота з даними без мережі не передбачена (ФВ-19),
 * тому чесно попереджаємо, що зміни можуть не зберегтися.
 */
export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div className="sys-banner offline" role="status">
      Немає інтернету. Зміни збережуться, щойно з’явиться зв’язок, якщо не закривати застосунок.
    </div>
  );
}
