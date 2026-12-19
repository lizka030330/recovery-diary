import { type Exercise } from '@r5/shared';
import { useAuth } from '../app/auth';
import { activeExercisesQuery } from '../lib/data/exercises';
import { useQueryData } from '../lib/hooks';
import { Loading } from '../features/pwa/Loading';
import { usePageTitle } from '../lib/usePageTitle';

/** ЗАГЛУШКА «Вправи»: список активних вправ (запит З-2). Екран будується на кроці 3. */
export function ExercisesPage() {
  usePageTitle('Вправи');
  const { user } = useAuth();
  const q = user ? activeExercisesQuery(user.uid) : null;
  const { data, loading } = useQueryData<Exercise<unknown>>(q, user?.uid ?? '');

  return (
    <section>
      <h1>Вправи</h1>
      {loading ? (
        <Loading />
      ) : data.length ? (
        <ul className="list">
          {data.map((e) => (
            <li key={e.id}>
              {e.name}{' '}
              <span className="muted">
                · {e.sets} × {e.amount}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="placeholder">[Вправ ще немає]</p>
      )}
    </section>
  );
}
