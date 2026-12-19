/**
 * Завантажує синтетичні дані в ЛОКАЛЬНІ емулятори (Auth + Firestore).
 * Спершу запусти `npm run dev` (або `npm run emulators`), потім у другому терміналі — `npm run seed`.
 *
 * Дати зсуваються так, щоб останній день набору був сьогодні (тоді на екранах видно «свіжі» дані).
 * Вхід: demo01@r5.test … demo10@r5.test, пароль r5demo123.
 * Посилання для перегляду даних demo-01: http://localhost:5173/v/demo-share-demo-01
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { addDays, CONSENT_VERSION, dayKey, paths } from '@r5/shared';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
const PROJECT_ID = process.env.GCLOUD_PROJECT ?? 'demo-r5';
if (!PROJECT_ID.startsWith('demo-')) {
  throw new Error('Seed-дані можна завантажувати лише в емулятор (проєкт demo-…).');
}

interface SeedDay {
  day: string;
  checkin: null | (Record<string, unknown> & { time: string });
  log: null | { planned: number; entries: Record<string, Record<string, unknown> & { time: string }> };
}
interface SeedUser {
  uid: string;
  title: string;
  timeZone: string;
  exercises: (Record<string, unknown> & { id: string; createdDay: string; archivedDay: string | null })[];
  days: SeedDay[];
}

const data = JSON.parse(readFileSync(resolve(import.meta.dirname, 'data/synthetic-users.json'), 'utf8')) as {
  period: { from: string; to: string };
  users: SeedUser[];
};

initializeApp({ projectId: PROJECT_ID });
const db = getFirestore();
const auth = getAuth();

// Зсув дат: останній день набору → сьогодні за Києвом.
const today = dayKey(new Date(), 'Europe/Kyiv');
const shiftDays = Math.round((Date.parse(today) - Date.parse(data.period.to)) / 86_400_000);
const shift = (d: string) => addDays(d, shiftDays);
/** Мітка часу для дня і години за Києвом (зима, UTC+2 — для тестових даних достатньо). */
const at = (day: string, hhmm = '09:00') => Timestamp.fromDate(new Date(`${day}T${hhmm.padStart(5, '0')}:00+02:00`));

async function loadUser(u: SeedUser, n: number) {
  const email = `demo${String(n).padStart(2, '0')}@r5.test`;
  await auth.deleteUser(u.uid).catch(() => undefined);
  await auth.createUser({ uid: u.uid, email, password: 'r5demo123', displayName: u.title });

  await db.recursiveDelete(db.doc(paths.user(u.uid)));
  const first = shift(u.exercises[0]?.createdDay ?? data.period.from);
  await db.doc(paths.user(u.uid)).set({
    createdAt: at(first, '08:00'),
    timeZone: u.timeZone,
    consent: { version: CONSENT_VERSION, acceptedAt: at(first, '08:01') },
  });

  const batch = db.bulkWriter();
  for (const { id, createdDay, archivedDay, ...ex } of u.exercises) {
    batch.set(db.doc(paths.exercise(u.uid, id)), {
      ...ex,
      archived: archivedDay !== null,
      archivedAt: archivedDay ? at(shift(archivedDay), '12:00') : null,
      createdAt: at(shift(createdDay), '08:05'),
      updatedAt: at(shift(archivedDay ?? createdDay), '12:00'),
    });
  }
  for (const d of u.days) {
    const day = shift(d.day);
    if (d.checkin) {
      const { time, ...c } = d.checkin;
      batch.set(db.doc(paths.checkin(u.uid, day)), { ...c, updatedAt: at(day, time) });
    }
    if (d.log) {
      const entries = Object.fromEntries(
        Object.entries(d.log.entries).map(([k, { time, ...e }]) => [k, { ...e, doneAt: at(day, time) }]),
      );
      batch.set(db.doc(paths.exerciseLog(u.uid, day)), {
        entries,
        planned: d.log.planned,
        updatedAt: at(day, '20:00'),
      });
    }
  }
  // Дійсне посилання для перевірки режиму перегляду
  const token = `demo-share-${u.uid}`;
  batch.set(db.doc(paths.share(token)), {
    ownerUid: u.uid,
    label: 'Реабілітолог',
    createdAt: at(today, '08:00'),
    expiresAt: at(addDays(today, 30), '08:00'),
    revoked: false,
  });
  await batch.close();
  return email;
}

for (const [i, u] of data.users.entries()) {
  const email = await loadUser(u, i + 1);
  console.log(`✓ ${email.padEnd(16)} ${u.title}`);
}
console.log(
  `\nГотово: ${data.users.length} користувачів, дані за ${shift(data.period.from)} … ${today}. Пароль: r5demo123`,
);
