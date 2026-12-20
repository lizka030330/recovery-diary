import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { formatDays, formatDose, type Exercise, type Slot } from '@r5/shared';
import { useAuth } from '../app/auth';
import { useQueryData } from '../lib/hooks';
import { activeExercisesQuery, restoreExercise } from '../lib/data/exercises';
import { saveErrorText } from '../lib/data/errors';
import { Loading } from '../features/pwa/Loading';
import { Toast } from '../components/Toast';
import { usePageTitle } from '../lib/usePageTitle';

type Item = Exercise<unknown> & { id: string };

/** Стан, з яким деталі вправи повертають на список після видалення. */
export interface DeletedState {
  deleted?: { id: string; name: string };
}

/** Блоки як у прототипі: Ранок, Вечір, Будь-коли. Вправа «ранок і вечір» стоїть в обох. */
const BLOCKS: { slot: Slot; title: string; dot: string }[] = [
  { slot: 'morning', title: 'Ранок', dot: 'var(--slot-morning)' },
  { slot: 'evening', title: 'Вечір', dot: 'var(--slot-evening)' },
  { slot: 'any', title: 'Будь-коли', dot: 'var(--slot-any)' },
];

function ExerciseCard({ e }: { e: Item }) {
  const allDays = e.days.length === 7;
  return (
    <li className="ex-card">
      <Link to={`/exercises/${e.id}`} className="ex-card-name">
        <strong>
          {e.name} <span aria-hidden="true">›</span>
        </strong>
        <span>
          {formatDose(e.sets, e.amount, e.unit)}
          {!allDays && ` · ${formatDays(e.days)}`}
        </span>
      </Link>
      {e.note && <p className="ex-note-inline">{e.note}</p>}
      {e.videoUrl && (
        <a className="pill-link" href={e.videoUrl} target="_blank" rel="noopener noreferrer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4v16l13-8z" />
          </svg>
          Відео техніки
          <span className="sr-only"> (відкриється в новій вкладці)</span>
        </a>
      )}
    </li>
  );
}

/**
 * Вкладка «Вправи» (ФВ-04): усі призначені вправи по блоках Ранок / Вечір / Будь-коли, як у прототипі v2.
 * Відмітки «Виконано» з оцінкою і фільтр «лише на сьогодні» додаються на етапі 2 (ФВ-05).
 */
export function ExercisesPage() {
  usePageTitle('Вправи');
  const { user } = useAuth();
  const uid = user?.uid ?? '';
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const deletedNow = (location.state as DeletedState | null)?.deleted;
  const active = useQueryData<Exercise<unknown>>(user ? activeExercisesQuery(uid) : null, `active-${uid}`);
  const clearState = useCallback(() => navigate('.', { replace: true, state: null }), [navigate]);

  async function restore(id: string, name: string) {
    try {
      await restoreExercise(uid, id);
      setMessage(`«${name}» повернуто.`);
    } catch (err) {
      setMessage(saveErrorText(err));
    }
  }

  const items = active.data as Item[];

  return (
    <section className="stack">
      <div className="ex-head">
        <h1>Вправи</h1>
      </div>

      {active.error ? (
        <p className="error" role="alert">
          {saveErrorText(active.error)}
        </p>
      ) : active.loading ? (
        <Loading />
      ) : items.length ? (
        <>
          <p className="info-strip">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17 1l4 4-4 4" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
            <span>
              <b>Програма повторюється сама</b> за днями тижня. Щодня додавати нічого не треба.
            </span>
          </p>
          {BLOCKS.map((b) => {
            const list = items.filter((e) => e.slots.includes(b.slot));
            if (!list.length) return null;
            return (
              <div key={b.slot} className="stack-sm">
                <h2 className="slot-title" id={`slot-${b.slot}`}>
                  <span className="dot" style={{ background: b.dot }} aria-hidden="true" />
                  {b.title}
                </h2>
                <ul className="ex-cards" aria-labelledby={`slot-${b.slot}`}>
                  {list.map((e) => (
                    <ExerciseCard key={e.id} e={e} />
                  ))}
                </ul>
              </div>
            );
          })}
        </>
      ) : (
        <div className="empty">
          <p>Тут будуть вправи від твого реабілітолога.</p>
          <p className="muted small">Додай першу — достатньо лише назви, решту можна змінити потім.</p>
        </div>
      )}

      <Link to="/exercises/new" className="add-dashed">
        + Додати вправу
      </Link>

      {deletedNow && !message && (
        <Toast
          text={`«${deletedNow.name}» видалено.`}
          actionLabel="Повернути"
          onAction={() => {
            clearState();
            void restore(deletedNow.id, deletedNow.name);
          }}
          onClose={clearState}
        />
      )}
      {message && <Toast text={message} onClose={() => setMessage(null)} duration={4000} />}
    </section>
  );
}
