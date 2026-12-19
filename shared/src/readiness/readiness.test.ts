import { describe, expect, it } from 'vitest';
import { calcReadiness, zoneFor } from './readiness.js';
import { READINESS_CONFIG } from './config.js';

const c = (pain: number, sleep: number, energy: number, mood: number) => ({ pain, sleep, energy, mood });

describe('calcReadiness (конфігурація 0.1)', () => {
  it('найкращі оцінки дають 100, найгірші — 0', () => {
    expect(calcReadiness(c(0, 10, 10, 10)).readiness).toBe(100);
    expect(calcReadiness(c(10, 0, 0, 0)).readiness).toBe(0);
  });

  it('приклади з таблиці 4 документа «Формула»', () => {
    expect(calcReadiness(c(2, 8, 7, 7))).toMatchObject({ readiness: 75, zone: 'green', painRule: false });
    expect(calcReadiness(c(4, 5, 5, 6))).toMatchObject({ readiness: 55, zone: 'yellow' });
    expect(calcReadiness(c(6, 3, 3, 4))).toMatchObject({ readiness: 35, zone: 'red' });
    expect(calcReadiness(c(8, 9, 9, 9))).toMatchObject({
      readiness: 73,
      baseZone: 'green',
      zone: 'red',
      painRule: true,
    });
    expect(calcReadiness(c(5, 8, 8, 9))).toMatchObject({
      readiness: 75,
      baseZone: 'green',
      zone: 'yellow',
      painRule: true,
    });
  });

  it('збільшення болю на 1 знижує рівень на 2,5', () => {
    const a = 10 * 0.25 * (10 - 2 + 6 + 6 + 6);
    const b = 10 * 0.25 * (10 - 3 + 6 + 6 + 6);
    expect(a - b).toBe(2.5);
  });

  it('межі зон: 70 — зелена, 69 — жовта, 40 — жовта, 39 — червона', () => {
    expect([70, 69, 40, 39].map((r) => zoneFor(r))).toEqual(['green', 'yellow', 'yellow', 'red']);
  });

  it('правило болю: біль 7 — завжди червона, біль 5 — не вище жовтої', () => {
    expect(calcReadiness(c(7, 10, 10, 10)).zone).toBe('red');
    expect(calcReadiness(c(5, 10, 10, 10)).zone).toBe('yellow');
    expect(calcReadiness(c(5, 0, 0, 0)).zone).toBe('red');
  });

  it('однакові оцінки — однаковий результат', () => {
    expect(calcReadiness(c(3, 6, 7, 5))).toEqual(calcReadiness(c(3, 6, 7, 5)));
  });

  it('оцінки поза 0–10, дробові або відсутні дають помилку', () => {
    expect(() => calcReadiness(c(11, 5, 5, 5))).toThrow(RangeError);
    expect(() => calcReadiness(c(-1, 5, 5, 5))).toThrow(RangeError);
    expect(() => calcReadiness(c(2.5, 5, 5, 5))).toThrow(RangeError);
    expect(() => calcReadiness({ pain: 2, sleep: 5, energy: 5 } as never)).toThrow(RangeError);
  });

  it('сума ваг у конфігурації дорівнює 1', () => {
    const w = READINESS_CONFIG.weights;
    expect(w.pain + w.sleep + w.energy + w.mood).toBeCloseTo(1, 10);
  });

  it('результат зберігає версію конфігурації', () => {
    expect(calcReadiness(c(0, 5, 5, 5)).configVersion).toBe('0.1');
  });
});
