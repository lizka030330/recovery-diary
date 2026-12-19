import { dayKey, paths, ZONE_TEXT, type Checkin } from '@r5/shared';
import { useAuth } from '../app/auth';
import { useDocData } from '../lib/hooks';
import { Loading } from '../features/pwa/Loading';
import { usePageTitle } from '../lib/usePageTitle';

/** ЗАГЛУШКА «Головна»: показує сьогоднішній чек-ін, якщо він є. Екран будується на кроці 3. */
export function HomePage() {
  usePageTitle('Головна');
  const { user, profile } = useAuth();
  const today = dayKey(new Date(), profile?.timeZone ?? 'Europe/Kyiv');
  const checkin = useDocData<Checkin<unknown>>(user ? paths.checkin(user.uid, today) : null);

  return (
    <section>
      <h1>Головна</h1>
      <p className="muted">Сьогодні {today}</p>
      {checkin.loading ? (
        <Loading />
      ) : checkin.data ? (
        <div className={`card zone-${checkin.data.zone}`}>
          <div className="big">{checkin.data.readiness}</div>
          <div>{ZONE_TEXT[checkin.data.zone].title}</div>
          <p>{ZONE_TEXT[checkin.data.zone].recommendation}</p>
        </div>
      ) : (
        <p className="placeholder">[Тут буде чек-ін: біль, сон, енергія, настрій]</p>
      )}
    </section>
  );
}
