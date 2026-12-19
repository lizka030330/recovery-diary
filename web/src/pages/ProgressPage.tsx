import { collection, documentId, query, where } from 'firebase/firestore';
import { addDays, dayKey, paths, type Checkin } from '@r5/shared';
import { useAuth } from '../app/auth';
import { db } from '../lib/firebase';
import { useQueryData } from '../lib/hooks';
import { Loading } from '../features/pwa/Loading';
import { usePageTitle } from '../lib/usePageTitle';

/** ЗАГЛУШКА «Прогрес»: кількість чек-інів за 30 днів (запит З-3). Графіки — Chart.js на кроці 3. */
export function ProgressPage() {
  usePageTitle('Прогрес');
  const { user, profile } = useAuth();
  const today = dayKey(new Date(), profile?.timeZone ?? 'Europe/Kyiv');
  const from = addDays(today, -29);
  const q = user
    ? query(collection(db, paths.checkins(user.uid)), where(documentId(), '>=', from), where(documentId(), '<=', today))
    : null;
  const { data, loading } = useQueryData<Checkin<unknown>>(q, `${user?.uid}-${from}`);

  return (
    <section>
      <h1>Прогрес</h1>
      {loading ? <Loading /> : <p>Чек-інів за 30 днів: {data.length}</p>}
      <p className="placeholder">[Тут будуть графіки і PDF-звіт]</p>
    </section>
  );
}
