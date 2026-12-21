import { deleteField, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { paths, type DayKey, type Rating, type Slot } from '@r5/shared';
import { db } from '../firebase';
import { runWrite } from './errors';

/** Що потрібно, щоб відмітити одне виконання (ФВ-05). */
export interface MarkInput {
  key: string;
  exerciseId: string;
  name: string;
  slot: Slot;
  rating: Rating;
}

/**
 * «Виконано» з оцінкою. Також оновлює planned — скільки виконань заплановано
 * на день, щоб графіки і звіт мали знаменник навіть після зміни програми.
 * Повторний виклик з іншою оцінкою просто змінює оцінку.
 */
export async function markDone(uid: string, day: DayKey, input: MarkInput, planned: number): Promise<void> {
  const { key, ...entry } = input;
  await runWrite(() =>
    setDoc(
      doc(db, paths.exerciseLog(uid, day)),
      {
        entries: { [key]: { ...entry, doneAt: serverTimestamp() } },
        planned,
        lastKey: key,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    ),
  );
}

/** Скасувати відмітку того ж дня. */
export async function undoDone(uid: string, day: DayKey, key: string, planned: number): Promise<void> {
  await runWrite(() =>
    updateDoc(doc(db, paths.exerciseLog(uid, day)), {
      [`entries.${key}`]: deleteField(),
      planned,
      lastKey: key,
      updatedAt: serverTimestamp(),
    }),
  );
}
