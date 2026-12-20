import { Link, useNavigate, useParams } from 'react-router';
import { draftFromExercise, paths, type Exercise } from '@r5/shared';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../app/auth';
import { useDocData } from '../lib/hooks';
import { updateExercise } from '../lib/data/exercises';
import { ExerciseForm } from '../features/exercises/ExerciseForm';
import { Loading } from '../features/pwa/Loading';
import { usePageTitle } from '../lib/usePageTitle';

/** «Редагувати вправу» (ФВ-04). Після збереження — назад до перегляду вправи. */
export function ExerciseEditPage() {
  usePageTitle('Редагувати вправу');
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const ex = useDocData<Exercise<unknown>>(user && id ? paths.exercise(user.uid, id) : null);
  const viewUrl = `/exercises/${id}`;

  let body;
  if (ex.loading) body = <Loading />;
  else if (ex.error || !ex.data || ex.data.archived)
    body = (
      <div className="empty">
        <p>Цієї вправи немає у твоєму списку.</p>
        <Link to="/exercises">До списку вправ</Link>
      </div>
    );
  else
    body = (
      <ExerciseForm
        key={id}
        initial={draftFromExercise(ex.data)}
        submitLabel="Зберегти зміни"
        onCancel={() => navigate(viewUrl)}
        onSubmit={async (d) => {
          if (!user) return;
          await updateExercise(user.uid, id, d);
          navigate(viewUrl, { replace: true });
        }}
      />
    );

  return (
    <section className="stack">
      <PageHeader back={viewUrl} backLabel="Назад до вправи">
        Редагувати вправу
      </PageHeader>
      {body}
    </section>
  );
}
