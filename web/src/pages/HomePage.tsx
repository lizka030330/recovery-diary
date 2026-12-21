import { Link } from 'react-router';
import {
  dayKey,
  paths,
  todayItems,
  todayProgress,
  ZONE_TEXT,
  type Checkin,
  type Exercise,
  type ExerciseLog,
} from '@r5/shared';
import { useAuth } from '../app/auth';
import { useDocData, useQueryData } from '../lib/hooks';
import { activeExercisesQuery } from '../lib/data/exercises';
import { Loading } from '../features/pwa/Loading';
import { ProgressRing } from '../components/ProgressRing';
import { usePageTitle } from '../lib/usePageTitle';

/** Картка «Вправи сьогодні: N з M» з переходом на вкладку «Вправи» (ФВ-05). */
function TodayExercisesCard({ uid, today }: { uid: string; today: string }) {
  const active = useQueryData<Exercise<unknown>>(activeExercisesQuery(uid), `active-${uid}`);
  const log = useDocData<ExerciseLog<unknown>>(paths.exerciseLog(uid, today));
  if (active.loading || log.loading) return null;
  const items = todayItems(active.data, today);
  const { done, total } = todayProgress(items, log.data?.entries);
  const sub =
    total === 0
      ? active.data.length
        ? 'Сьогодні за програмою вправ немає'
        : 'Додай вправи від реабілітолога'
      : done === total
        ? 'Усе зроблено'
        : 'Перейти до вправ';
  return (
    <Link to="/exercises" className="today-card">
      {total > 0 && <ProgressRing done={done} total={total} size={48} />}
      <div>
        <strong>Вправи сьогодні{total > 0 && `: ${done} з ${total}`}</strong>
        <span>{sub}</span>
      </div>
      <span aria-hidden="true">›</span>
    </Link>
  );
}

/** «Головна»: картка вправ на сьогодні; чек-ін додається на етапі 3. */
export function HomePage() {
  usePageTitle('Головна');
  const { user, profile } = useAuth();
  const today = dayKey(new Date(), profile?.timeZone ?? 'Europe/Kyiv');
  const checkin = useDocData<Checkin<unknown>>(user ? paths.checkin(user.uid, today) : null);

  return (
    <section className="stack">
      <h1>Головна</h1>
      {user && <TodayExercisesCard uid={user.uid} today={today} />}
      {checkin.loading ? (
        <Loading />
      ) : checkin.data ? (
        <div className={`card zone-${checkin.data.zone}`}>
          <div className="big">{checkin.data.readiness}</div>
          <div>{ZONE_TEXT[checkin.data.zone].title}</div>
          <p>{ZONE_TEXT[checkin.data.zone].recommendation}</p>
        </div>
      ) : (
        <p className="placeholder">[Тут буде чек-ін: біль, сон, енергія, настрій — етап 3]</p>
      )}
    </section>
  );
}
