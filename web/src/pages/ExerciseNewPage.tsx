import { useNavigate } from 'react-router';
import { PageHeader } from '../components/PageHeader';
import { defaultExerciseDraft } from '@r5/shared';
import { useAuth } from '../app/auth';
import { addExercise } from '../lib/data/exercises';
import { ExerciseForm } from '../features/exercises/ExerciseForm';
import { usePageTitle } from '../lib/usePageTitle';

/** «Нова вправа» (ФВ-04). */
export function ExerciseNewPage() {
  usePageTitle('Нова вправа');
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="stack">
      <PageHeader back="/exercises" backLabel="Назад до вправ">
        Нова вправа
      </PageHeader>
      <ExerciseForm
        initial={defaultExerciseDraft()}
        submitLabel="Додати вправу"
        onSubmit={async (d) => {
          if (!user) return;
          await addExercise(user.uid, d);
          navigate('/exercises', { replace: true });
        }}
      />
    </section>
  );
}
