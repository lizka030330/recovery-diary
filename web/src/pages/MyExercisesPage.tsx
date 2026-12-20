import { Navigate } from 'react-router';

/** Старе посилання «Мої вправи»: тепер увесь список — на вкладці «Вправи» (як у прототипі v2). */
export function MyExercisesPage() {
  return <Navigate to="/exercises" replace />;
}
