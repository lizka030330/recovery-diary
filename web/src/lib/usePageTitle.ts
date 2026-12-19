import { useEffect } from 'react';

/** Назва вкладки браузера: «Головна · Р5». */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Р5` : 'Р5';
  }, [title]);
}
