import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  dayKey,
  formatDays,
  formatDose,
  notTodayExercises,
  paths,
  RATING_LABELS,
  RATINGS,
  SLOT_LABELS,
  splitByDone,
  todayItems,
  type Exercise,
  type ExerciseLog,
  type Rating,
  type Slot,
  type TodayItem,
} from '@r5/shared';
import { useAuth } from '../app/auth';
import { useDocData, useQueryData } from '../lib/hooks';
import { activeExercisesQuery, restoreExercise } from '../lib/data/exercises';
import { markDone, undoDone } from '../lib/data/logs';
import { saveErrorText } from '../lib/data/errors';
import { Loading } from '../features/pwa/Loading';
import { Toast } from '../components/Toast';
import { ProgressRing } from '../components/ProgressRing';
import { usePageTitle } from '../lib/usePageTitle';

type Item = Exercise<unknown> & { id: string };

/** Стан, з яким деталі вправи повертають на список після видалення. */
export interface DeletedState {
  deleted?: { id: string; name: string };
}

/** Блоки як у прототипі: Ранок, Вечір, Будь-коли. Вправа «ранок і вечір» стоїть в обох. */
const BLOCKS: { slot: Slot; dot: string }[] = [
  { slot: 'morning', dot: 'var(--slot-morning)' },
  { slot: 'evening', dot: 'var(--slot-evening)' },
  { slot: 'any', dot: 'var(--slot-any)' },
];

function VideoPill({ url }: { url: string }) {
  return (
    <a className="pill-link" href={url} target="_blank" rel="noopener noreferrer">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M7 4v16l13-8z" />
      </svg>
      Відео техніки
      <span className="sr-only"> (відкриється в новій вкладці)</span>
    </a>
  );
}

interface TodoProps {
  it: TodayItem<Item>;
  rating: boolean;
  busy: boolean;
  onStart: () => void;
  onCancel: () => void;
  onRate: (r: Rating) => void;
}

/** Картка невиконаної вправи: «Виконано» → «Легко / Нормально / Боляче» (ФВ-05). */
function TodoCard({ it, rating, busy, onStart, onCancel, onRate }: TodoProps) {
  const e = it.exercise;
  return (
    <li className={`ex-card${rating ? ' rating' : ''}`}>
      <div className="ex-card-top">
        <Link to={`/exercises/${e.id}`} className="ex-card-name">
          <strong>
            {e.name} <span aria-hidden="true">›</span>
          </strong>
          <span>{formatDose(e.sets, e.amount, e.unit)}</span>
        </Link>
        {!rating && (
          <button type="button" className="done-btn" onClick={onStart}>
            Виконано<span className="sr-only">: {e.name}</span>
          </button>
        )}
      </div>
      {e.note && <p className="ex-note-inline">{e.note}</p>}
      {e.videoUrl && <VideoPill url={e.videoUrl} />}
      {rating && (
        <div className="rate" role="group" aria-label={`Як пройшло: ${e.name}`}>
          <p className="rate-q">Як пройшло? Обери, щоб зарахувати</p>
          <div className="rate-btns">
            {RATINGS.map((r) => (
              <button key={r} type="button" className={`rate-${r}`} disabled={busy} onClick={() => onRate(r)}>
                {RATING_LABELS[r]}
              </button>
            ))}
          </div>
          <button type="button" className="link small rate-cancel" onClick={onCancel} disabled={busy}>
            скасувати
          </button>
        </div>
      )}
    </li>
  );
}

/**
 * Вкладка «Вправи» (ФВ-04, ФВ-05): невиконані вправи на сьогодні по блоках Ранок / Вечір / Будь-коли,
 * «Виконано» з оцінкою, згорнутий рядок «Виконано: N» зі скасуванням і зміною оцінки,
 * а також вправи, яких сьогодні немає в програмі.
 */
export function ExercisesPage() {
  usePageTitle('Вправи');
  const { user, profile } = useAuth();
  const uid = user?.uid ?? '';
  const today = dayKey(new Date(), profile?.timeZone ?? 'Europe/Kyiv');
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const [rating, setRating] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [showOther, setShowOther] = useState(false);
  const deletedNow = (location.state as DeletedState | null)?.deleted;
  const active = useQueryData<Exercise<unknown>>(user ? activeExercisesQuery(uid) : null, `active-${uid}`);
  const log = useDocData<ExerciseLog<unknown>>(user ? paths.exerciseLog(uid, today) : null);
  const clearState = useCallback(() => navigate('.', { replace: true, state: null }), [navigate]);

  const exercises = active.data as Item[];
  const items = todayItems(exercises, today);
  const { todo, done } = splitByDone(items, log.data?.entries);
  const other = notTodayExercises(exercises, today);
  const planned = items.length;

  async function restore(id: string, name: string) {
    try {
      await restoreExercise(uid, id);
      setMessage(`«${name}» повернуто.`);
    } catch (err) {
      setMessage(saveErrorText(err));
    }
  }

  async function rate(it: TodayItem<Item>, r: Rating) {
    setBusy(it.key);
    try {
      await markDone(
        uid,
        today,
        { key: it.key, exerciseId: it.exercise.id, name: it.exercise.name, slot: it.slot, rating: r },
        planned,
      );
      setRating(null);
    } catch (err) {
      setMessage(saveErrorText(err));
    } finally {
      setBusy(null);
    }
  }

  async function undo(it: TodayItem<Item>) {
    setBusy(it.key);
    try {
      await undoDone(uid, today, it.key, planned);
      setMessage(`Відмітку «${it.exercise.name}» скасовано.`);
    } catch (err) {
      setMessage(saveErrorText(err));
    } finally {
      setBusy(null);
    }
  }

  const loading = active.loading || log.loading;
  const error = active.error ?? log.error;

  return (
    <section className="stack">
      <div className="ex-head">
        <h1>Вправи</h1>
        {!loading && planned > 0 && <ProgressRing done={done.length} total={planned} />}
      </div>

      {error ? (
        <p className="error" role="alert">
          {saveErrorText(error)}
        </p>
      ) : loading ? (
        <Loading />
      ) : exercises.length ? (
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

          {planned === 0 && (
            <p className="all-done">Сьогодні вправ за програмою немає. Відпочинок теж частина відновлення.</p>
          )}
          {planned > 0 && todo.length === 0 && (
            <p className="all-done" role="status">
              Усі вправи на сьогодні зроблено. Так тримати!
            </p>
          )}

          {BLOCKS.map((b) => {
            const list = todo.filter((it) => it.slot === b.slot);
            if (!list.length) return null;
            return (
              <div key={b.slot} className="stack-sm">
                <h2 className="slot-title" id={`slot-${b.slot}`}>
                  <span className="dot" style={{ background: b.dot }} aria-hidden="true" />
                  {SLOT_LABELS[b.slot]}
                </h2>
                <ul className="ex-cards" aria-labelledby={`slot-${b.slot}`}>
                  {list.map((it) => (
                    <TodoCard
                      key={it.key}
                      it={it}
                      rating={rating === it.key}
                      busy={busy === it.key}
                      onStart={() => setRating(it.key)}
                      onCancel={() => setRating(null)}
                      onRate={(r) => void rate(it, r)}
                    />
                  ))}
                </ul>
              </div>
            );
          })}

          {done.length > 0 && (
            <div className="stack-sm">
              <button
                type="button"
                className="fold"
                aria-expanded={showDone}
                aria-controls="done-list"
                onClick={() => setShowDone((v) => !v)}
              >
                <span>✓ Виконано: {done.length}</span>
                <span>{showDone ? 'Згорнути' : 'Показати'}</span>
              </button>
              {showDone && (
                <ul className="done-list" id="done-list">
                  {done.map((it) => (
                    <li key={it.key} className="done-row">
                      <div>
                        <strong>{it.exercise.name}</strong>
                        <span className="muted small">
                          {SLOT_LABELS[it.slot]} · {RATING_LABELS[it.rating]}
                        </span>
                      </div>
                      <div className="done-actions" role="group" aria-label={`Оцінка: ${it.exercise.name}`}>
                        {RATINGS.map((r) => (
                          <button
                            key={r}
                            type="button"
                            className={`rate-chip rate-${r}`}
                            aria-pressed={it.rating === r}
                            disabled={busy === it.key}
                            onClick={() => it.rating !== r && void rate(it, r)}
                          >
                            {RATING_LABELS[r]}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="link small"
                          disabled={busy === it.key}
                          onClick={() => void undo(it)}
                        >
                          Скасувати<span className="sr-only"> відмітку: {it.exercise.name}</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {other.length > 0 && (
            <div className="stack-sm">
              <button
                type="button"
                className="fold"
                aria-expanded={showOther}
                aria-controls="other-list"
                onClick={() => setShowOther((v) => !v)}
              >
                <span>Не сьогодні: {other.length}</span>
                <span>{showOther ? 'Згорнути' : 'Показати'}</span>
              </button>
              {showOther && (
                <ul className="ex-cards" id="other-list">
                  {other.map((e) => (
                    <li key={e.id} className="ex-card">
                      <Link to={`/exercises/${e.id}`} className="ex-card-name">
                        <strong>
                          {e.name} <span aria-hidden="true">›</span>
                        </strong>
                        <span>
                          {formatDose(e.sets, e.amount, e.unit)} · {formatDays(e.days)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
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
