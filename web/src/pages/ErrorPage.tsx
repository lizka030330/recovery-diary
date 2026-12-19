import { isRouteErrorResponse, useRouteError } from 'react-router';
import { NotFoundPage } from './NotFoundPage';

/** Замість білої сторінки: зрозуміле повідомлення і кнопка, яка перезапускає застосунок. */
export function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  console.error(error);
  return (
    <main className="screen narrow auth">
      <img src="/icons/icon-192.png" alt="Р5" width={64} height={64} className="auth-logo" />
      <h1>Щось пішло не так</h1>
      <p className="muted">
        Застосунок натрапив на помилку. Твої збережені дані в безпеці. Спробуй відкрити його ще раз.
      </p>
      <button className="primary" onClick={() => window.location.assign('/')}>
        Відкрити знову
      </button>
    </main>
  );
}
