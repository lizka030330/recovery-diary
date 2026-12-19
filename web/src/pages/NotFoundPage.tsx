import { Link } from 'react-router';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Сторінку не знайдено');
  return (
    <main className="screen narrow">
      <h1>Сторінку не знайдено</h1>
      <Link to="/">На головну</Link>
    </main>
  );
}
