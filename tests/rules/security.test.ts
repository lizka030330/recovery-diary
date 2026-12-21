import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DAY, OTHER, OWNER, VIEWER, createEnv, days, newCheckin, newExercise, newLog, profile, share } from './helpers';

let env: RulesTestEnvironment;

/** Стан бази перед кожним тестом: власник зі згодою, його дані та посилання різних видів. */
async function seed() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, `users/${OWNER}`), profile(true));
    await setDoc(doc(db, `users/${OWNER}/exercises/ex1`), {
      ...newExercise(),
      createdAt: days(-5),
      updatedAt: days(-5),
    });
    await setDoc(doc(db, `users/${OWNER}/checkins/${DAY}`), { ...newCheckin(), updatedAt: days(0) });
    await setDoc(doc(db, `users/${OWNER}/exerciseLogs/${DAY}`), { ...newLog(), updatedAt: days(0) });
    await setDoc(doc(db, `users/${OWNER}/messages/${DAY}`), { text: 'Привіт', source: 'template', zone: 'yellow' });
    await setDoc(doc(db, 'shares/valid'), share());
    await setDoc(doc(db, 'shares/expired'), share({ createdAt: days(-40), expiresAt: days(-10) }));
    await setDoc(doc(db, 'shares/revoked'), share({ revoked: true }));
    await setDoc(doc(db, `users/${OTHER}`), profile(true));
  });
}

/** Переглядач отримує дозвіл за посиланням (анонімний вхід). */
async function grant(token: string) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), `viewerGrants/${VIEWER}`), { token, ownerUid: OWNER, createdAt: days(0) });
  });
}

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

beforeAll(async () => {
  env = await createEnv();
});
afterAll(async () => {
  await env.cleanup();
});
beforeEach(async () => {
  await env.clearFirestore();
  await seed();
});

describe('Т2. Правила безпеки Firestore', () => {
  it('ТБ-01: власник читає і змінює свої вправи, чек-іни і відмітки', async () => {
    const db = as(OWNER);
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/exercises/ex1`)));
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/exerciseLogs/${DAY}`)));
    await assertSucceeds(setDoc(doc(db, `users/${OWNER}/exercises/ex2`), newExercise()));
    await assertSucceeds(setDoc(doc(db, `users/${OWNER}/checkins/2027-02-04`), newCheckin()));
    await assertSucceeds(setDoc(doc(db, `users/${OWNER}/exerciseLogs/2027-02-04`), newLog()));
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/messages/${DAY}`)));
  });

  it('ТБ-02: інший користувач не читає і не змінює чужі дані', async () => {
    const db = as(OTHER);
    await assertFails(getDoc(doc(db, `users/${OWNER}`)));
    await assertFails(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    await assertFails(getDocs(collection(db, `users/${OWNER}/exercises`)));
    await assertFails(setDoc(doc(db, `users/${OWNER}/checkins/2027-02-04`), newCheckin()));
    await assertFails(setDoc(doc(db, `users/${OWNER}/exercises/x`), newExercise()));
  });

  it('ТБ-03: запит без входу в систему', async () => {
    const db = anon();
    await assertFails(getDoc(doc(db, `users/${OWNER}`)));
    await assertFails(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    await assertFails(getDoc(doc(db, 'shares/valid')));
  });

  it('ТБ-04: запис чек-іну або вправи до надання згоди', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users/noconsent'), profile(false));
    });
    const db = as('noconsent');
    await assertFails(setDoc(doc(db, `users/noconsent/checkins/${DAY}`), newCheckin()));
    await assertFails(setDoc(doc(db, 'users/noconsent/exercises/e'), newExercise()));
    await assertFails(setDoc(doc(as('nodoc'), `users/nodoc/checkins/${DAY}`), newCheckin()));
  });

  it('ТБ-05: чек-ін з оцінкою поза 0–10 або неповний', async () => {
    const db = as(OWNER);
    const ref = doc(db, `users/${OWNER}/checkins/2027-02-04`);
    await assertFails(setDoc(ref, newCheckin({ pain: 11 })));
    await assertFails(setDoc(ref, newCheckin({ sleep: -1 })));
    await assertFails(setDoc(ref, newCheckin({ mood: 7.5 })));
    await assertFails(setDoc(ref, newCheckin({ readiness: 101 })));
    await assertFails(setDoc(ref, newCheckin({ zone: 'blue' })));
    await assertFails(setDoc(ref, newCheckin({ extra: 'поле' })));
    const { energy: _skip, ...noEnergy } = newCheckin();
    await assertFails(setDoc(ref, noEnergy));
  });

  it('ТБ-06: переглядач з дійсним посиланням читає вправи, чек-іни і відмітки', async () => {
    await grant('valid');
    const db = as(VIEWER);
    await assertSucceeds(getDocs(collection(db, `users/${OWNER}/exercises`)));
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/exerciseLogs/${DAY}`)));
  });

  it('ТБ-07: переглядач не змінює дані власника', async () => {
    await grant('valid');
    const db = as(VIEWER);
    await assertFails(setDoc(doc(db, `users/${OWNER}/checkins/${DAY}`), newCheckin()));
    await assertFails(setDoc(doc(db, `users/${OWNER}/exercises/x`), newExercise()));
    await assertFails(deleteDoc(doc(db, `users/${OWNER}/exercises/ex1`)));
    await assertFails(updateDoc(doc(db, 'shares/valid'), { revoked: true }));
  });

  it('ТБ-08: переглядач не читає повідомлення ШІ і профіль зі згодою', async () => {
    await grant('valid');
    const db = as(VIEWER);
    await assertFails(getDoc(doc(db, `users/${OWNER}/messages/${DAY}`)));
    await assertFails(getDoc(doc(db, `users/${OWNER}`)));
  });

  it('ТБ-09: після завершення терміну дії посилання — відмова', async () => {
    await grant('expired');
    const db = as(VIEWER);
    await assertFails(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    await assertFails(getDoc(doc(db, 'shares/expired')));
    await assertFails(
      setDoc(doc(db, `viewerGrants/${VIEWER}`), { token: 'expired', ownerUid: OWNER, createdAt: serverTimestamp() }),
    );
  });

  it('ТБ-10: після вимкнення посилання власником — відмова', async () => {
    await grant('valid');
    await assertSucceeds(getDoc(doc(as(VIEWER), `users/${OWNER}/checkins/${DAY}`)));
    await assertSucceeds(updateDoc(doc(as(OWNER), 'shares/valid'), { revoked: true }));
    await assertFails(getDoc(doc(as(VIEWER), `users/${OWNER}/checkins/${DAY}`)));
  });

  it('ТБ-11: без документа дозволу viewerGrants — відмова', async () => {
    const db = as(VIEWER);
    await assertFails(getDoc(doc(db, `users/${OWNER}/checkins/${DAY}`)));
    // Дозвіл можна створити лише для дійсного посилання і лише для себе
    await assertSucceeds(
      setDoc(doc(db, `viewerGrants/${VIEWER}`), { token: 'valid', ownerUid: OWNER, createdAt: serverTimestamp() }),
    );
    await assertFails(
      setDoc(doc(as(OTHER), `viewerGrants/${VIEWER}`), {
        token: 'valid',
        ownerUid: OWNER,
        createdAt: serverTimestamp(),
      }),
    );
    await assertFails(
      setDoc(doc(as('v2'), 'viewerGrants/v2'), { token: 'valid', ownerUid: OTHER, createdAt: serverTimestamp() }),
    );
  });

  it('ТБ-12: користувач не отримує списком чужі посилання', async () => {
    await assertFails(getDocs(collection(as(OTHER), 'shares')));
    await assertFails(getDocs(query(collection(as(OTHER), 'shares'), where('ownerUid', '==', OWNER))));
    await assertSucceeds(getDocs(query(collection(as(OWNER), 'shares'), where('ownerUid', '==', OWNER))));
  });

  it('ТБ-13: посилання з терміном дії понад 30 днів — відмова', async () => {
    const db = as(OWNER);
    const base = { ownerUid: OWNER, label: 'Мама', createdAt: serverTimestamp(), revoked: false };
    await assertFails(setDoc(doc(db, 'shares/long'), { ...base, expiresAt: days(31) }));
    await assertFails(setDoc(doc(db, 'shares/past'), { ...base, expiresAt: days(-1) }));
    await assertFails(setDoc(doc(db, 'shares/foreign'), { ...base, ownerUid: OTHER, expiresAt: days(10) }));
    await assertSucceeds(setDoc(doc(db, 'shares/ok'), { ...base, expiresAt: days(29) }));
  });

  it('ТБ-14: клієнт не записує повідомлення ШІ і лічильник aiUsage', async () => {
    const db = as(OWNER);
    await assertFails(
      setDoc(doc(db, `users/${OWNER}/messages/2027-02-04`), { text: 'фейк', source: 'ai', zone: 'green' }),
    );
    await assertFails(setDoc(doc(db, 'aiUsage/2027-02'), { count: 0 }));
    await assertFails(getDoc(doc(db, 'aiUsage/2027-02')));
  });
});

describe('Додаткові перевірки моделі даних', () => {
  it('профіль: створюється лише власником, згода ставиться з часом сервера', async () => {
    const db = as('newbie');
    const ref = doc(db, 'users/newbie');
    await assertFails(
      setDoc(doc(db, 'users/someone'), { createdAt: serverTimestamp(), timeZone: 'Europe/Kyiv', consent: null }),
    );
    await assertSucceeds(setDoc(ref, { createdAt: serverTimestamp(), timeZone: 'Europe/Kyiv', consent: null }));
    await assertSucceeds(updateDoc(ref, { consent: { version: '1.0', acceptedAt: serverTimestamp() } }));
    await assertFails(updateDoc(ref, { createdAt: serverTimestamp() }));
    await assertFails(deleteDoc(ref));
  });

  it('вправа: перевірка полів (validExercise)', async () => {
    const db = as(OWNER);
    const ref = doc(db, `users/${OWNER}/exercises/v`);
    await assertFails(setDoc(ref, newExercise({ name: '' })));
    await assertFails(setDoc(ref, newExercise({ name: 'х'.repeat(81) })));
    await assertFails(setDoc(ref, newExercise({ sets: 0 })));
    await assertFails(setDoc(ref, newExercise({ amount: 1000 })));
    await assertFails(setDoc(ref, newExercise({ unit: 'kg' })));
    await assertFails(setDoc(ref, newExercise({ slots: [] })));
    await assertFails(setDoc(ref, newExercise({ slots: ['night'] })));
    await assertFails(setDoc(ref, newExercise({ days: [0] })));
    await assertFails(setDoc(ref, newExercise({ videoUrl: 'http://youtu.be/x' })));
    await assertFails(setDoc(ref, newExercise({ note: 'х'.repeat(501) })));
    await assertSucceeds(
      setDoc(ref, newExercise({ note: 'Повільно', videoUrl: 'https://youtu.be/x', slots: ['any'], days: [1, 3, 5] })),
    );
  });

  it('вправа: архівування дозволене, а createdAt змінювати не можна', async () => {
    const db = as(OWNER);
    const ref = doc(db, `users/${OWNER}/exercises/ex1`);
    await assertSucceeds(
      updateDoc(ref, { archived: true, archivedAt: serverTimestamp(), updatedAt: serverTimestamp() }),
    );
    await assertFails(updateDoc(ref, { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  });

  it('вправа: назва не з самих пробілів, час і дні без повторів', async () => {
    const ref = doc(as(OWNER), `users/${OWNER}/exercises/w`);
    await assertFails(setDoc(ref, newExercise({ name: '   ' })));
    await assertFails(setDoc(ref, newExercise({ slots: ['any', 'morning'] })));
    await assertFails(setDoc(ref, newExercise({ slots: ['morning', 'morning'] })));
    await assertFails(setDoc(ref, newExercise({ days: [1, 1] })));
    await assertFails(setDoc(ref, newExercise({ videoUrl: 'https://youtu.be/a b' })));
    await assertFails(setDoc(ref, newExercise({ note: null })));
    await assertFails(setDoc(ref, newExercise({ extra: 1 })));
    await assertSucceeds(setDoc(ref, newExercise({ slots: ['evening'], days: [6, 7] })));
  });

  it('вправа: архів узгоджений з датою прибирання, повернення дозволене', async () => {
    const ref = doc(as(OWNER), `users/${OWNER}/exercises/ex1`);
    await assertFails(updateDoc(ref, { archived: true, archivedAt: null, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { archived: false, archivedAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertSucceeds(
      updateDoc(ref, { archived: true, archivedAt: serverTimestamp(), updatedAt: serverTimestamp() }),
    );
    await assertSucceeds(updateDoc(ref, { archived: false, archivedAt: null, updatedAt: serverTimestamp() }));
  });

  it('вправа: інший користувач не прибирає і не змінює чужу вправу', async () => {
    const ref = doc(as(OTHER), `users/${OWNER}/exercises/ex1`);
    await assertFails(updateDoc(ref, { archived: true, archivedAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { name: 'Чуже', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(as(OTHER), `users/${OWNER}/exercises/new`), newExercise()));
  });

  it('вправа: оновлення без нової мітки часу відхиляється', async () => {
    const ref = doc(as(OWNER), `users/${OWNER}/exercises/ex1`);
    await assertFails(updateDoc(ref, { name: 'Інша назва' }));
    await assertSucceeds(updateDoc(ref, { name: 'Інша назва', updatedAt: serverTimestamp() }));
  });

  it('чек-ін не видаляється клієнтом', async () => {
    await assertFails(deleteDoc(doc(as(OWNER), `users/${OWNER}/checkins/${DAY}`)));
  });
  it('відмітки: «Виконано» з оцінкою, зміна оцінки і скасування так, як пише застосунок', async () => {
    const ref = doc(as(OWNER), `users/${OWNER}/exerciseLogs/${DAY}`);
    const mark = (rating: string) =>
      setDoc(
        ref,
        {
          entries: {
            ex1_evening: { exerciseId: 'ex1', name: 'Присідання', slot: 'evening', rating, doneAt: serverTimestamp() },
          },
          planned: 2,
          lastKey: 'ex1_evening',
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    await assertSucceeds(mark('easy'));
    await assertSucceeds(mark('painful'));
    await assertSucceeds(
      updateDoc(ref, { 'entries.ex1_evening': deleteField(), planned: 2, updatedAt: serverTimestamp() }),
    );
    await assertFails(updateDoc(ref, { 'entries.ex1_morning': deleteField(), planned: 2 }));
    await assertFails(updateDoc(ref, { planned: 99, updatedAt: serverTimestamp() }));
  });

  it('відмітки: інший користувач не відмічає і не скасовує чужі', async () => {
    const ref = doc(as(OTHER), `users/${OWNER}/exerciseLogs/${DAY}`);
    await assertFails(
      updateDoc(ref, { 'entries.ex1_morning': deleteField(), planned: 2, updatedAt: serverTimestamp() }),
    );
    await assertFails(setDoc(ref, newLog(), { merge: true }));
  });
  it('відмітки: база відхиляє неправильну оцінку, чужий ключ, кілька відміток за раз і свій час', async () => {
    const ref = doc(as(OWNER), `users/${OWNER}/exerciseLogs/${DAY}`);
    const entry = (over: Record<string, unknown> = {}) => ({
      exerciseId: 'ex1',
      name: 'Присідання',
      slot: 'evening',
      rating: 'easy',
      doneAt: serverTimestamp(),
      ...over,
    });
    const write = (entries: Record<string, unknown>, lastKey: string) =>
      setDoc(ref, { entries, planned: 2, lastKey, updatedAt: serverTimestamp() }, { merge: true });
    await assertFails(write({ ex1_evening: entry({ rating: 'super' }) }, 'ex1_evening'));
    await assertFails(write({ ex1_evening: entry({ slot: 'night' }) }, 'ex1_evening'));
    await assertFails(write({ ex1_any: entry() }, 'ex1_any'));
    await assertFails(write({ ex1_evening: entry({ doneAt: days(-3) }) }, 'ex1_evening'));
    await assertFails(write({ ex1_evening: entry({ extra: 1 }) }, 'ex1_evening'));
    await assertFails(write({ ex1_evening: entry({ name: '' }) }, 'ex1_evening'));
    await assertFails(write({ ex1_evening: entry() }, 'ex1_morning'));
    await assertFails(
      write({ ex1_evening: entry(), ex2_any: entry({ exerciseId: 'ex2', slot: 'any' }) }, 'ex1_evening'),
    );
    await assertSucceeds(write({ ex1_evening: entry() }, 'ex1_evening'));
  });
});
