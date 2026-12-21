import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { serverTimestamp, Timestamp } from 'firebase/firestore';

export const OWNER = 'owner';
export const OTHER = 'other';
export const VIEWER = 'viewer';
export const DAY = '2027-02-03';

export async function createEnv(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: 'demo-r5',
    firestore: {
      rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
}

const days = (n: number) => Timestamp.fromMillis(Date.now() + n * 86_400_000);

export const profile = (withConsent = true) => ({
  createdAt: Timestamp.now(),
  timeZone: 'Europe/Kyiv',
  consent: withConsent ? { version: '1.0', acceptedAt: Timestamp.now() } : null,
});

/** Вправа так, як її записує клієнт (мітки часу — serverTimestamp). */
export const newExercise = (over: Record<string, unknown> = {}) => ({
  name: 'Присідання біля стільця',
  sets: 3,
  amount: 10,
  unit: 'reps',
  slots: ['morning', 'evening'],
  days: [1, 2, 3, 4, 5, 6, 7],
  archived: false,
  archivedAt: null,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

export const newCheckin = (over: Record<string, unknown> = {}) => ({
  pain: 3,
  sleep: 7,
  energy: 6,
  mood: 7,
  readiness: 68,
  baseZone: 'yellow',
  zone: 'yellow',
  painRule: false,
  configVersion: '0.1',
  updatedAt: serverTimestamp(),
  ...over,
});

export const newLog = () => ({
  entries: {
    ex1_morning: {
      exerciseId: 'ex1',
      name: 'Присідання',
      slot: 'morning',
      rating: 'normal',
      doneAt: serverTimestamp(),
    },
  },
  planned: 2,
  lastKey: 'ex1_morning',
  updatedAt: serverTimestamp(),
});

export const share = (over: Record<string, unknown> = {}) => ({
  ownerUid: OWNER,
  label: 'Реабілітолог',
  createdAt: Timestamp.now(),
  expiresAt: days(30),
  revoked: false,
  ...over,
});

export { days };
