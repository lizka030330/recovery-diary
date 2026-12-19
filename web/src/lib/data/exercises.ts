import {
  addDoc,
  collection,
  deleteField,
  doc,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { normalizeExerciseDraft, paths, validateExerciseDraft, type ExerciseDraft } from '@r5/shared';
import { db } from '../firebase';
import { runWrite, SaveError } from './errors';

/** Активні вправи користувача, від найстаршої (для списку «Мої вправи»). */
export const activeExercisesQuery = (uid: string) =>
  query(collection(db, paths.exercises(uid)), where('archived', '==', false), orderBy('createdAt'));

/** Прибрані (архівні) вправи — для графіків і звіту за минулі дні. */
export const archivedExercisesQuery = (uid: string) =>
  query(collection(db, paths.exercises(uid)), where('archived', '==', true), orderBy('createdAt'));

function checked(draft: ExerciseDraft) {
  const errors = validateExerciseDraft(draft);
  const first = Object.values(errors)[0];
  if (first) throw new SaveError(first);
  return normalizeExerciseDraft(draft);
}

/** Нова вправа (ФВ-04). Повертає її id. */
export async function addExercise(uid: string, draft: ExerciseDraft): Promise<string> {
  const { note, videoUrl, ...rest } = checked(draft);
  const ref = await runWrite(() =>
    addDoc(collection(db, paths.exercises(uid)), {
      ...rest,
      ...(note ? { note } : {}),
      ...(videoUrl ? { videoUrl } : {}),
      archived: false,
      archivedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  return ref.id;
}

/** Зміна вправи. Порожні нотатка чи відео видаляються з документа. */
export async function updateExercise(uid: string, id: string, draft: ExerciseDraft): Promise<void> {
  const { note, videoUrl, ...rest } = checked(draft);
  await runWrite(() =>
    updateDoc(doc(db, paths.exercise(uid, id)), {
      ...rest,
      note: note ?? deleteField(),
      videoUrl: videoUrl ?? deleteField(),
      updatedAt: serverTimestamp(),
    }),
  );
}

/**
 * «Видалити» = прибрати в архів: вправа зникає зі списку і з планів,
 * а старі відмітки виконання лишаються на графіках і у звіті.
 */
export async function archiveExercise(uid: string, id: string): Promise<void> {
  await runWrite(() =>
    updateDoc(doc(db, paths.exercise(uid, id)), {
      archived: true,
      archivedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
}

/** «Повернути» після випадкового прибирання. */
export async function restoreExercise(uid: string, id: string): Promise<void> {
  await runWrite(() =>
    updateDoc(doc(db, paths.exercise(uid, id)), {
      archived: false,
      archivedAt: null,
      updatedAt: serverTimestamp(),
    }),
  );
}
