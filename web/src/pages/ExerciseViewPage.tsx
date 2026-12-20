import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { formatDays, formatDose, formatSlots, paths, type Exercise } from '@r5/shared';
import { useAuth } from '../app/auth';
import { useDocData } from '../lib/hooks';
import { archiveExercise } from '../lib/data/exercises';
import { saveErrorText } from '../lib/data/errors';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { Loading } from '../features/pwa/Loading';
import { usePageTitle } from '../lib/usePageTitle';
import type { DeletedState } from './ExercisesPage';

/** Коротка адреса відео для підпису: youtu.be/abc замість https://www.youtu.be/abc?si=… */
function shortUrl(url: string): string {
  try {
    const u = new URL(url);
    return (u.host.replace(/^www\./, '') + u.pathname).replace(/\/$/, '');
  } catch {
    return url;
  }
}

/** Деталі вправи (ФВ-04): відео, коли й у які дні, нотатка, «Редагувати» і «Видалити». */
export function ExerciseViewPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const ex = useDocData<Exercise<unknown>>(user && id ? paths.exercise(user.uid, id) : null);
  const [askDelete, setAskDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePageTitle(ex.data?.name ?? 'Вправа');

  async function remove() {
    if (!user || !ex.data) return;
    setAskDelete(false);
    try {
      await archiveExercise(user.uid, id);
      const state: DeletedState = { deleted: { id, name: ex.data.name } };
      navigate('/exercises', { replace: true, state });
    } catch (err) {
      setError(saveErrorText(err));
    }
  }

  const header = (title: string) => (
    <PageHeader back="/exercises" backLabel="Назад до вправ">
      {title}
    </PageHeader>
  );

  if (ex.loading)
    return (
      <section className="stack">
        {header('Вправа')}
        <Loading />
      </section>
    );

  const e = ex.data;
  if (ex.error || !e || e.archived)
    return (
      <section className="stack">
        {header('Вправа')}
        <div className="empty">
          <p>Цієї вправи немає у твоєму списку.</p>
          <Link to="/exercises">До списку вправ</Link>
        </div>
      </section>
    );

  return (
    <section className="stack ex-view">
      {header('Вправа')}

      {e.videoUrl ? (
        <a className="ex-hero" href={e.videoUrl} target="_blank" rel="noopener noreferrer">
          <svg className="figure" width="140" height="140" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="18" r="9" fill="#fff" />
            <path
              d="M50 28v30M50 40l-18 10M50 40l18 10M50 58l-14 26M50 58l14 26"
              stroke="#fff"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="video-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26">
              <path d="M7 4v16l13-8z" fill="currentColor" />
            </svg>
          </span>
          <span className="video-url">{shortUrl(e.videoUrl)}</span>
          <span className="sr-only">Дивитись відео техніки (відкриється в новій вкладці)</span>
        </a>
      ) : (
        <div className="ex-hero">
          <svg className="figure" width="140" height="140" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="18" r="9" fill="#fff" />
            <path
              d="M50 28v30M50 40l-18 10M50 40l18 10M50 58l-14 26M50 58l14 26"
              stroke="#fff"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="no-video">Відео не додано</span>
        </div>
      )}

      <div>
        <h2 className="ex-title">{e.name}</h2>
        <p className="ex-dose">{formatDose(e.sets, e.amount, e.unit)}</p>
      </div>

      <dl className="ex-tiles">
        <div>
          <dt>Коли</dt>
          <dd>{formatSlots(e.slots)}</dd>
        </div>
        <div>
          <dt>Дні</dt>
          <dd>{formatDays(e.days)}</dd>
        </div>
      </dl>

      {e.note && (
        <div className="note-card">
          <h3 className="caps">Нотатка фахівця</h3>
          <p>{e.note}</p>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="ex-actions">
        <Link to={`/exercises/${id}/edit`} className="button primary">
          Редагувати
        </Link>
        <button type="button" className="danger-outline" onClick={() => setAskDelete(true)}>
          Видалити вправу
        </button>
        <p className="muted small center-text">Історія виконань залишиться у звітах.</p>
      </div>

      <ConfirmDialog
        open={askDelete}
        title="Видалити вправу?"
        confirmLabel="Видалити"
        danger
        onCancel={() => setAskDelete(false)}
        onConfirm={() => void remove()}
      >
        <p>
          «{e.name}» зникне зі списку і з планів. Відмітки, які ти вже зробив, залишаться в історії прогресу та у звіті.
        </p>
      </ConfirmDialog>
    </section>
  );
}
