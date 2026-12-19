import { describe, expect, it } from 'vitest';
import {
  clampInt,
  defaultExerciseDraft,
  draftFromExercise,
  formatDays,
  formatDose,
  formatSlots,
  isVideoUrl,
  normalizeExerciseDraft,
  plural,
  toggleDay,
  toggleSlot,
  validateExerciseDraft,
  type ExerciseDraft,
} from './exercise.js';

const draft = (over: Partial<ExerciseDraft> = {}): ExerciseDraft => ({
  ...defaultExerciseDraft(),
  name: 'Присідання',
  ...over,
});

describe('ФВ-04. Вправа: значення за замовчуванням', () => {
  it('1 × 10 разів, «Будь-коли», «Щодня», без нотатки й відео', () => {
    expect(defaultExerciseDraft()).toEqual({
      name: '',
      sets: 1,
      amount: 10,
      unit: 'reps',
      slots: ['any'],
      days: [1, 2, 3, 4, 5, 6, 7],
      note: '',
      videoUrl: '',
    });
  });

  it('вправа з самою назвою проходить перевірку', () => {
    expect(validateExerciseDraft(draft())).toEqual({});
  });
});

describe('ФВ-04. Вправа: перевірка форми', () => {
  it('назва обов’язкова і до 80 символів', () => {
    expect(validateExerciseDraft(draft({ name: '   ' })).name).toBe('Введи назву вправи.');
    expect(validateExerciseDraft(draft({ name: 'х'.repeat(80) })).name).toBeUndefined();
    expect(validateExerciseDraft(draft({ name: 'х'.repeat(81) })).name).toMatch(/до 80/);
  });

  it('підходи 1–20, обсяг 1–999, лише цілі числа', () => {
    expect(validateExerciseDraft(draft({ sets: 0 })).sets).toBeDefined();
    expect(validateExerciseDraft(draft({ sets: 21 })).sets).toBeDefined();
    expect(validateExerciseDraft(draft({ sets: 2.5 })).sets).toBeDefined();
    expect(validateExerciseDraft(draft({ amount: 0 })).amount).toBeDefined();
    expect(validateExerciseDraft(draft({ amount: 1000 })).amount).toBeDefined();
    expect(validateExerciseDraft(draft({ sets: 20, amount: 999 }))).toEqual({});
  });

  it('час: хоча б один, «Будь-коли» не поєднується з ранком чи вечором', () => {
    expect(validateExerciseDraft(draft({ slots: [] })).slots).toBeDefined();
    expect(validateExerciseDraft(draft({ slots: ['any', 'morning'] })).slots).toMatch(/не поєднується/);
    expect(validateExerciseDraft(draft({ slots: ['morning', 'evening'] }))).toEqual({});
  });

  it('дні: хоча б один день тижня', () => {
    expect(validateExerciseDraft(draft({ days: [] })).days).toBe('Обери хоча б один день.');
    expect(validateExerciseDraft(draft({ days: [1, 3, 5] }))).toEqual({});
  });

  it('нотатка до 500 символів', () => {
    expect(validateExerciseDraft(draft({ note: 'х'.repeat(500) })).note).toBeUndefined();
    expect(validateExerciseDraft(draft({ note: 'х'.repeat(501) })).note).toMatch(/до 500/);
  });

  it('відео лише за посиланням https', () => {
    expect(isVideoUrl('https://youtu.be/abc')).toBe(true);
    expect(isVideoUrl('http://youtu.be/abc')).toBe(false);
    expect(isVideoUrl('javascript:alert(1)')).toBe(false);
    expect(isVideoUrl('https://')).toBe(false);
    expect(isVideoUrl('https://localhost')).toBe(false);
    expect(validateExerciseDraft(draft({ videoUrl: 'youtu.be/abc' })).videoUrl).toBeDefined();
    expect(validateExerciseDraft(draft({ videoUrl: '' }))).toEqual({});
  });
});

describe('ФВ-04. Вправа: підготовка до запису', () => {
  it('прибирає зайві пробіли, повтори і впорядковує дні та час', () => {
    expect(
      normalizeExerciseDraft(
        draft({
          name: '  Мʼяч   до стіни ',
          slots: ['evening', 'morning'],
          days: [5, 1, 3],
          note: '  ',
          videoUrl: ' ',
        }),
      ),
    ).toEqual({
      name: 'Мʼяч до стіни',
      sets: 1,
      amount: 10,
      unit: 'reps',
      slots: ['morning', 'evening'],
      days: [1, 3, 5],
      note: null,
      videoUrl: null,
    });
  });

  it('форма редагування бере значення з вправи', () => {
    const d = draftFromExercise({ ...draft(), note: undefined, videoUrl: 'https://youtu.be/x' });
    expect(d.note).toBe('');
    expect(d.videoUrl).toBe('https://youtu.be/x');
  });
});

describe('ФВ-04. Вправа: чипи і лічильники', () => {
  it('«Будь-коли» скидає ранок і вечір, ранок скидає «Будь-коли»', () => {
    expect(toggleSlot(['any'], 'morning')).toEqual(['morning']);
    expect(toggleSlot(['morning'], 'evening')).toEqual(['morning', 'evening']);
    expect(toggleSlot(['morning', 'evening'], 'any')).toEqual(['any']);
    expect(toggleSlot(['morning'], 'morning')).toEqual(['any']);
  });

  it('останній день зняти не можна', () => {
    expect(toggleDay([1, 2], 2)).toEqual([1]);
    expect(toggleDay([3], 3)).toEqual([3]);
    expect(toggleDay([5], 1)).toEqual([1, 5]);
  });

  it('кнопки «–» і «+» не виходять за межі', () => {
    expect(clampInt(0, 1, 20)).toBe(1);
    expect(clampInt(21, 1, 20)).toBe(20);
    expect(clampInt(7, 1, 20)).toBe(7);
  });
});

describe('ФВ-04. Вправа: тексти', () => {
  it('українські форми числа', () => {
    expect([1, 2, 5, 11, 12, 21, 22, 25, 111].map((n) => plural(n, 'раз', 'рази', 'разів'))).toEqual([
      'раз',
      'рази',
      'разів',
      'разів',
      'разів',
      'раз',
      'рази',
      'разів',
      'разів',
    ]);
  });

  it('доза, час і дні', () => {
    expect(formatDose(3, 10, 'reps')).toBe('3 × 10 разів');
    expect(formatDose(1, 1, 'min')).toBe('1 × 1 хвилина');
    expect(formatDose(2, 30, 'sec')).toBe('2 × 30 секунд');
    expect(formatSlots(['any'])).toBe('Будь-коли');
    expect(formatSlots(['morning', 'evening'])).toBe('Ранок і вечір');
    expect(formatSlots(['evening'])).toBe('Вечір');
    expect(formatDays([1, 2, 3, 4, 5, 6, 7])).toBe('Щодня');
    expect(formatDays([1, 2, 3, 4, 5])).toBe('Будні');
    expect(formatDays([6, 7])).toBe('Вихідні');
    expect(formatDays([5, 1, 3])).toBe('Пн, Ср, Пт');
  });
});
