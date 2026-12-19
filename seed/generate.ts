/**
 * Генератор синтетичних даних: 10 модельних користувачів × 30 днів (300 щоденних записів).
 * Кожен день — окремий запис; пропущений день має checkin: null.
 * Детермінований (фіксоване зерно), тому повторний запуск дає той самий JSON.
 * Запуск: npm run seed:generate  →  seed/data/synthetic-users.json
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  addDays,
  calcReadiness,
  logEntryKey,
  plannedForDay,
  type CheckinScores,
  type Exercise,
  type IsoWeekday,
  type PlanItem,
  type Rating,
  type Slot,
} from '@r5/shared';

const START = '2027-01-04'; // понеділок
const DAYS = 30;
const ALL: IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

// ---------- псевдовипадкові числа з зерном ----------
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v: number) => Math.max(0, Math.min(10, Math.round(v)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- набір вправ ----------
type SeedExercise = Pick<Exercise, 'name' | 'sets' | 'amount' | 'unit' | 'slots' | 'days' | 'note'> & {
  id: string;
  createdDay: string;
  archivedDay: string | null;
};
const LIB: Omit<SeedExercise, 'id' | 'createdDay' | 'archivedDay'>[] = [
  { name: 'Присідання біля стільця', sets: 3, amount: 10, unit: 'reps', slots: ['morning', 'evening'], days: ALL },
  { name: 'Розтяжка задньої поверхні стегна', sets: 2, amount: 30, unit: 'sec', slots: ['any'], days: ALL },
  { name: 'Підйоми на носки', sets: 3, amount: 15, unit: 'reps', slots: ['morning'], days: [1, 3, 5] },
  { name: 'Ходьба', sets: 1, amount: 20, unit: 'min', slots: ['any'], days: ALL, note: 'Рівним темпом' },
  { name: 'Еспандер для кисті', sets: 3, amount: 12, unit: 'reps', slots: ['evening'], days: ALL },
  { name: 'Планка на колінах', sets: 3, amount: 20, unit: 'sec', slots: ['any'], days: [2, 4, 6] },
];

// ---------- модельні профілі ----------
type Curve = (t: number, i: number) => CheckinScores; // t = 0…1 за період, i = номер дня
interface Profile {
  id: string;
  title: string;
  description: string;
  exercises: number[]; // індекси з LIB
  curve: Curve;
  skip: (i: number, rnd: () => number) => boolean; // пропуск дня
  adherence: number; // імовірність виконати заплановану вправу
  startOffset?: number; // з якого дня користувач почав
  archive?: { lib: number; day: number };
}

const never = () => false;
const PROFILES: Profile[] = [
  {
    id: 'demo-01',
    title: 'Поступове відновлення',
    description: 'Біль зменшується з 6 до 2, сон і енергія зростають.',
    exercises: [0, 1, 3],
    curve: (t) => ({ pain: lerp(6, 2, t), sleep: lerp(5, 8, t), energy: lerp(4, 8, t), mood: lerp(5, 8, t) }),
    skip: never,
    adherence: 0.85,
  },
  {
    id: 'demo-02',
    title: 'Плато',
    description: 'Стабільно середні оцінки без помітної динаміки.',
    exercises: [0, 2],
    curve: () => ({ pain: 4, sleep: 6, energy: 5, mood: 6 }),
    skip: never,
    adherence: 0.7,
  },
  {
    id: 'demo-03',
    title: 'Загострення болю',
    description: 'Добрий стан, загострення болю з 12-го по 18-й день, потім спад.',
    exercises: [0, 1, 4],
    curve: (_t, i) => {
      const flare = i >= 11 && i <= 17;
      return flare ? { pain: 7.5, sleep: 4, energy: 4, mood: 4 } : { pain: 2.5, sleep: 7, energy: 7, mood: 7 };
    },
    skip: never,
    adherence: 0.8,
  },
  {
    id: 'demo-04',
    title: 'Погіршення сну',
    description: 'Біль низький, але сон поступово погіршується, з ним енергія і настрій.',
    exercises: [1, 3],
    curve: (t) => ({ pain: 2, sleep: lerp(8, 3, t), energy: lerp(7, 4, t), mood: lerp(7, 4, t) }),
    skip: never,
    adherence: 0.75,
  },
  {
    id: 'demo-05',
    title: 'Нерегулярне заповнення',
    description: 'Пропускає близько 40 % днів.',
    exercises: [0, 3],
    curve: () => ({ pain: 3, sleep: 6, energy: 6, mood: 6 }),
    skip: (_i, r) => r() < 0.4,
    adherence: 0.5,
  },
  {
    id: 'demo-06',
    title: 'Стабільно добре',
    description: 'Переважно зелена зона.',
    exercises: [0, 2, 3, 5],
    curve: () => ({ pain: 1, sleep: 8, energy: 8, mood: 8 }),
    skip: never,
    adherence: 0.95,
  },
  {
    id: 'demo-07',
    title: 'Важкий період',
    description: 'Високий біль і низька енергія, переважно червона і жовта зони.',
    exercises: [1, 4],
    curve: () => ({ pain: 6.5, sleep: 4, energy: 3, mood: 4 }),
    skip: (_i, r) => r() < 0.1,
    adherence: 0.4,
  },
  {
    id: 'demo-08',
    title: 'Спади на вихідних',
    description: 'Будні — добре, на вихідних гірший сон і настрій.',
    exercises: [0, 2],
    curve: (_t, i) => {
      const weekend = [5, 6].includes(i % 7);
      return weekend ? { pain: 3, sleep: 4, energy: 5, mood: 4 } : { pain: 3, sleep: 7, energy: 7, mood: 7 };
    },
    skip: never,
    adherence: 0.8,
  },
  {
    id: 'demo-09',
    title: 'Відновлення з відкатом',
    description: 'Покращення, відкат на 20–23-й день, потім знову покращення.',
    exercises: [0, 1, 5],
    curve: (t, i) => {
      if (i >= 19 && i <= 22) return { pain: 6, sleep: 5, energy: 4, mood: 4 };
      return { pain: lerp(5, 2, t), sleep: lerp(5, 7, t), energy: lerp(5, 8, t), mood: lerp(5, 7, t) };
    },
    skip: never,
    adherence: 0.8,
  },
  {
    id: 'demo-10',
    title: 'Новий користувач',
    description: 'Почав користуватися з 11-го дня; одну вправу фахівець прибрав на 21-й день.',
    exercises: [0, 3, 4],
    curve: (t) => ({ pain: lerp(5, 3, t), sleep: 6, energy: lerp(5, 7, t), mood: 6 }),
    skip: never,
    adherence: 0.7,
    startOffset: 10,
    archive: { lib: 4, day: 20 },
  },
];

// ---------- генерація ----------
const ratingFor = (pain: number, r: number): Rating =>
  pain >= 6
    ? r < 0.6
      ? 'painful'
      : 'normal'
    : pain >= 3
      ? r < 0.2
        ? 'painful'
        : r < 0.7
          ? 'normal'
          : 'easy'
      : r < 0.6
        ? 'easy'
        : 'normal';
const slotsFor = (s: Slot[]): Slot[] => (s.includes('any') ? ['any'] : s);
const doneHour: Record<Slot, number> = { morning: 8, evening: 19, any: 13 };

const users = PROFILES.map((p, pi) => {
  const rnd = mulberry32(1000 + pi);
  const start = addDays(START, p.startOffset ?? 0);
  const exercises: SeedExercise[] = p.exercises.map((li, k) => ({
    id: `${p.id}-ex${k + 1}`,
    ...LIB[li]!,
    createdDay: start,
    archivedDay: p.archive && p.archive.lib === li ? addDays(START, p.archive.day) : null,
  }));
  const plan: PlanItem[] = exercises.map((e) => ({
    slots: e.slots,
    days: e.days,
    createdDay: e.createdDay,
    archivedDay: e.archivedDay,
  }));

  const days = [] as unknown[];
  for (let i = 0; i < DAYS; i++) {
    const day = addDays(START, i);
    if (day < start || p.skip(i, rnd)) {
      days.push({ day, checkin: null, log: null }); // пропущений день: запису немає, а не нуль
      continue;
    }
    const base = p.curve(i / (DAYS - 1), i);
    const noise = () => (rnd() - 0.5) * 2; // ±1
    const scores: CheckinScores = {
      pain: clamp(base.pain + noise()),
      sleep: clamp(base.sleep + noise()),
      energy: clamp(base.energy + noise()),
      mood: clamp(base.mood + noise()),
    };
    const r = calcReadiness(scores);
    const minutes = 7 * 60 + Math.floor(rnd() * 180); // чек-ін між 07:00 і 10:00
    const checkin = {
      ...scores,
      ...r,
      time: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
    };

    const planned = plannedForDay(plan, day);
    const intensity = r.zone === 'green' ? 1 : r.zone === 'yellow' ? 0.85 : 0.5;
    const entries: Record<string, unknown> = {};
    for (const [k, e] of exercises.entries()) {
      if (plannedForDay([plan[k]!], day) === 0) continue;
      for (const slot of slotsFor(e.slots)) {
        if (rnd() > p.adherence * intensity) continue;
        entries[logEntryKey(e.id, slot)] = {
          exerciseId: e.id,
          name: e.name,
          slot,
          rating: ratingFor(scores.pain, rnd()),
          time: `${doneHour[slot]}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}`,
        };
      }
    }
    days.push({ day, checkin, log: Object.keys(entries).length ? { entries, planned } : null });
  }
  return { uid: p.id, title: p.title, description: p.description, timeZone: 'Europe/Kyiv', exercises, days };
});

const out = {
  description:
    'Синтетичні дані для розробки й перевірки: 10 модельних користувачів, період 30 днів. ' +
    'Пропущений день — відсутній запис, а не нуль. Рівень готовності обчислено формулою конфігурації 0.1.',
  period: { from: START, to: addDays(START, DAYS - 1) },
  users,
};
const file = resolve(import.meta.dirname, 'data/synthetic-users.json');
writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
const total = users.reduce((s, u) => s + u.days.length, 0);
const filled = users.reduce((s, u) => s + u.days.filter((d) => (d as { checkin: unknown }).checkin).length, 0);
console.log(`Записано ${file}: ${users.length} користувачів, ${total} щоденних записів, з них ${filled} із чек-іном.`);
