import { setGlobalOptions } from 'firebase-functions/v2';
import { onCall } from 'firebase-functions/v2/https';
import { dayKey } from '@r5/shared';

// Регіон має збігатися з регіоном бази Firestore.
setGlobalOptions({ region: 'europe-central2', maxInstances: 5 });

// Функції з документа «Архітектура і стек» (таблиця 4) з'являться на кроці 5:
//   generateDailyMessage — одне повідомлення підтримки на день (Claude Haiku 5.5 або шаблон);
//   deleteAccount        — повне видалення облікового запису і даних;
//   cleanupExpiredShares — щоденне очищення прострочених посилань і дозволів переглядачів.

/** Тимчасова функція для перевірки, що емулятор функцій працює. Видалити на кроці 5. */
export const ping = onCall(() => {
  return { ok: true, today: dayKey(new Date(), 'Europe/Kyiv') };
});
