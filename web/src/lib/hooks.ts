import { useEffect, useState } from 'react';
import { doc, onSnapshot, type DocumentData, type Query } from 'firebase/firestore';
import { db } from './firebase';

type State<T> = { data: T; loading: boolean; error: Error | null };

/** Підписка на документ за шляхом. data = null — документа немає. */
export function useDocData<T>(path: string | null): State<T | null> {
  const [state, setState] = useState<{ key: string | null; data: T | null; error: Error | null }>({
    key: null,
    data: null,
    error: null,
  });
  useEffect(() => {
    if (!path) return;
    // «Документа немає» з локального кешу ще не означає, що його немає на сервері
    // (так буває без інтернету). Такі знімки пропускаємо і чекаємо відповідь сервера.
    return onSnapshot(
      doc(db, path),
      { includeMetadataChanges: true },
      (s) => {
        if (s.metadata.fromCache && !s.exists()) return;
        setState({ key: path, data: s.exists() ? (s.data() as T) : null, error: null });
      },
      (error) => setState({ key: path, data: null, error }),
    );
  }, [path]);
  // Поки не прийшла відповідь саме для цього шляху — стан «завантаження».
  const fresh = path !== null && state.key === path;
  return { data: fresh ? state.data : null, loading: path !== null && !fresh, error: fresh ? state.error : null };
}

/** Підписка на запит. key має змінюватися разом із запитом (наприклад, uid і період). */
export function useQueryData<T>(q: Query<DocumentData> | null, key: string): State<(T & { id: string })[]> {
  const [state, setState] = useState<{ key: string | null; data: (T & { id: string })[]; error: Error | null }>({
    key: null,
    data: [],
    error: null,
  });
  useEffect(() => {
    if (!q) return;
    // Знімки з локального кешу пропускаємо: вони можуть містити лише частину періоду,
    // а офлайн-режим поза межами роботи. Чекаємо відповідь сервера.
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (s) => s.metadata.fromCache || setState({ key, data: s.docs.map((d) => ({ id: d.id, ...(d.data() as T) })), error: null }),
      (error) => setState({ key, data: [], error }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- запит перевизначається за ключем
  }, [key, q === null]);
  const fresh = q !== null && state.key === key;
  return { data: fresh ? state.data : [], loading: q !== null && !fresh, error: fresh ? state.error : null };
}
