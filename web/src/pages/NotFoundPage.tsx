import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="screen narrow">
      <h1>Сторінку не знайдено</h1>
      <Link to="/">На головну</Link>
    </main>
  );
}
