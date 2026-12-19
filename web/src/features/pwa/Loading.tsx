import { useOnline } from './useOnline';

/**
 * «Завантаження…». Без інтернету дані не приходять (офлайн-режим не передбачено, ФВ-19),
 * тому замість нескінченного очікування пояснюємо, що треба під'єднатися до мережі.
 */
export function Loading({ center = false }: { center?: boolean }) {
  const online = useOnline();
  const cls = center ? 'center muted' : 'muted';
  if (online) return <p className={cls}>Завантаження…</p>;
  return <p className={cls}>Немає інтернету. Під’єднайся до мережі, і дані з’являться автоматично.</p>;
}
