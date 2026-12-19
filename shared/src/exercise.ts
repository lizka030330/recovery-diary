import type { Exercise, IsoWeekday, Slot, Unit } from './types.js';

/** Межі полів вправи. Ті самі числа перевіряють правила Firestore (validExercise). */
export const EXERCISE_LIMITS = {
  nameMax: 80,
  setsMin: 1,
  setsMax: 20,
  amountMin: 1,
  amountMax: 999,
  noteMax: 500,
  videoUrlMax: 500,
} as const;

export const ALL_DAYS: IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

/** Дані форми вправи (ФВ-04). Мітки часу й архів додає шар даних. */
export interface ExerciseDraft {
  name: string;
  sets: number;
  amount: number;
  unit: Unit;
  slots: Slot[];
  days: IsoWeekday[];
  note: string;
  videoUrl: string;
}

/** Значення за замовчуванням: 1 × 10 разів, «Будь-коли», «Щодня». */
export function defaultExerciseDraft(): ExerciseDraft {
  return { name: '', sets: 1, amount: 10, unit: 'reps', slots: ['any'], days: [...ALL_DAYS], note: '', videoUrl: '' };
}

/** Форма для редагування з наявної вправи. */
export function draftFromExercise(
  e: Pick<Exercise<unknown>, keyof ExerciseDraft | 'note' | 'videoUrl'>,
): ExerciseDraft {
  return {
    name: e.name,
    sets: e.sets,
    amount: e.amount,
    unit: e.unit,
    slots: [...e.slots],
    days: [...e.days],
    note: e.note ?? '',
    videoUrl: e.videoUrl ?? '',
  };
}

export type ExerciseField = 'name' | 'sets' | 'amount' | 'unit' | 'slots' | 'days' | 'note' | 'videoUrl';
export type ExerciseErrors = Partial<Record<ExerciseField, string>>;

const UNITS: Unit[] = ['reps', 'sec', 'min'];
const isInt = (v: number, min: number, max: number) => Number.isInteger(v) && v >= min && v <= max;

/** Чи посилання на відео коректне: лише https і з адресою сайту. */
export function isVideoUrl(v: string): boolean {
  if (!v.startsWith('https://') || v.length > EXERCISE_LIMITS.videoUrlMax) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && u.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Помилки форми українською, по одній на поле. Порожній об'єкт — усе гаразд. */
export function validateExerciseDraft(d: ExerciseDraft): ExerciseErrors {
  const L = EXERCISE_LIMITS;
  const e: ExerciseErrors = {};
  const name = d.name.trim();
  if (!name) e.name = 'Введи назву вправи.';
  else if (name.length > L.nameMax) e.name = `Назва задовга: до ${L.nameMax} символів.`;
  if (!isInt(d.sets, L.setsMin, L.setsMax)) e.sets = `Підходів може бути від ${L.setsMin} до ${L.setsMax}.`;
  if (!isInt(d.amount, L.amountMin, L.amountMax)) e.amount = `Обсяг може бути від ${L.amountMin} до ${L.amountMax}.`;
  if (!UNITS.includes(d.unit)) e.unit = 'Обери одиницю.';
  const slots = new Set(d.slots);
  if (slots.size === 0) e.slots = 'Обери, коли виконувати.';
  else if (slots.has('any') && slots.size > 1) e.slots = '«Будь-коли» не поєднується з ранком чи вечором.';
  else if ([...slots].some((s) => !['any', 'morning', 'evening'].includes(s))) e.slots = 'Обери, коли виконувати.';
  if (d.days.length === 0) e.days = 'Обери хоча б один день.';
  else if (d.days.some((x) => !ALL_DAYS.includes(x))) e.days = 'Обери дні тижня.';
  if (d.note.trim().length > L.noteMax) e.note = `Нотатка задовга: до ${L.noteMax} символів.`;
  const url = d.videoUrl.trim();
  if (url && !isVideoUrl(url)) e.videoUrl = 'Встав посилання, що починається з https://';
  return e;
}

/**
 * Дані для запису у Firestore: назва й нотатка без зайвих пробілів, дні й час
 * без повторів і по порядку. Порожні необов'язкові поля не записуються (null).
 */
export function normalizeExerciseDraft(d: ExerciseDraft) {
  const order: Slot[] = ['any', 'morning', 'evening'];
  const note = d.note.trim();
  const videoUrl = d.videoUrl.trim();
  return {
    name: d.name.trim().replace(/\s+/g, ' '),
    sets: d.sets,
    amount: d.amount,
    unit: d.unit,
    slots: order.filter((s) => d.slots.includes(s)),
    days: ALL_DAYS.filter((x) => d.days.includes(x)),
    note: note || null,
    videoUrl: videoUrl || null,
  };
}

/**
 * Перемикання чипа «Коли». «Будь-коли» скидає ранок і вечір;
 * ранок чи вечір скидає «Будь-коли»; зняти останній вибір не можна.
 */
export function toggleSlot(current: Slot[], slot: Slot): Slot[] {
  if (slot === 'any') return ['any'];
  const rest: Slot[] = current.filter((s) => s !== 'any');
  const next: Slot[] = rest.includes(slot) ? rest.filter((s) => s !== slot) : [...rest, slot];
  const ordered: Slot[] = ['morning', 'evening'];
  return next.length ? ordered.filter((s) => next.includes(s)) : ['any'];
}

/** Перемикання дня тижня; зняти останній день не можна. */
export function toggleDay(current: IsoWeekday[], day: IsoWeekday): IsoWeekday[] {
  const next = current.includes(day) ? current.filter((x) => x !== day) : [...current, day];
  return next.length ? ALL_DAYS.filter((x) => next.includes(x)) : current;
}

/** Обмежує число межами (для кнопок «–» і «+»). */
export const clampInt = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

/** Українська форма слова для числа: 1 раз, 2 рази, 5 разів. */
export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

const UNIT_FORMS: Record<Unit, [string, string, string]> = {
  reps: ['раз', 'рази', 'разів'],
  sec: ['секунда', 'секунди', 'секунд'],
  min: ['хвилина', 'хвилини', 'хвилин'],
};

/** Назва одиниці для кнопок вибору. */
export const UNIT_LABELS: Record<Unit, string> = { reps: 'разів', sec: 'секунд', min: 'хвилин' };

export const SLOT_LABELS: Record<Slot, string> = { any: 'Будь-коли', morning: 'Ранок', evening: 'Вечір' };

export const DAY_SHORT: Record<IsoWeekday, string> = { 1: 'Пн', 2: 'Вт', 3: 'Ср', 4: 'Чт', 5: 'Пт', 6: 'Сб', 7: 'Нд' };

/** «3 × 10 разів», «1 × 30 секунд». */
export function formatDose(sets: number, amount: number, unit: Unit): string {
  const [one, few, many] = UNIT_FORMS[unit];
  return `${sets} × ${amount} ${plural(amount, one, few, many)}`;
}

/** «Будь-коли», «Ранок і вечір». */
export function formatSlots(slots: Slot[]): string {
  if (slots.includes('any') || slots.length === 0) return SLOT_LABELS.any;
  if (slots.includes('morning') && slots.includes('evening')) return 'Ранок і вечір';
  return SLOT_LABELS[slots[0] ?? 'any'];
}

/** «Щодня», «Будні», «Вихідні» або «Пн, Ср, Пт». */
export function formatDays(days: IsoWeekday[]): string {
  const set = ALL_DAYS.filter((x) => days.includes(x));
  if (set.length === 7) return 'Щодня';
  if (set.join() === '1,2,3,4,5') return 'Будні';
  if (set.join() === '6,7') return 'Вихідні';
  return set.map((x) => DAY_SHORT[x]).join(', ');
}
