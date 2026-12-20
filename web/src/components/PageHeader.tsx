import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface Props {
  /** Куди веде стрілка «назад». */
  back: string;
  /** Підпис стрілки для читача екрана, наприклад «Назад до списку вправ». */
  backLabel: string;
  children: ReactNode;
}

/** Заголовок екрана як у прототипі: стрілка «‹» і назва в один рядок. */
export function PageHeader({ back, backLabel, children }: Props) {
  return (
    <header className="page-head">
      <Link to={back} className="back-arrow" aria-label={backLabel}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M15 5l-7 7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
      <h1>{children}</h1>
    </header>
  );
}
