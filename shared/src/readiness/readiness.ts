import type { CheckinScores, Zone } from '../types.js';
import { READINESS_CONFIG, type ReadinessConfig } from './config.js';

export interface Readiness {
  /** «Рівень готовності», 0–100. */
  readiness: number;
  /** Зона за числом, до правила болю. */
  baseZone: Zone;
  /** Остаточна зона після правила болю. */
  zone: Zone;
  /** true, якщо правило болю знизило зону. */
  painRule: boolean;
  configVersion: string;
}

const ORDER: Zone[] = ['red', 'yellow', 'green'];
const lower = (a: Zone, b: Zone): Zone => (ORDER.indexOf(a) <= ORDER.indexOf(b) ? a : b);

function assertScore(name: string, v: unknown): asserts v is number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 10) {
    throw new RangeError(`Оцінка «${name}» має бути цілим числом від 0 до 10, отримано: ${String(v)}`);
  }
}

/** Зона за значенням «Рівня готовності» (без правила болю). */
export function zoneFor(readiness: number, cfg: ReadinessConfig = READINESS_CONFIG): Zone {
  if (readiness >= cfg.thresholds.green) return 'green';
  if (readiness >= cfg.thresholds.yellow) return 'yellow';
  return 'red';
}

/**
 * Р = round(10 × (w_Б·(10 − Б) + w_С·С + w_Е·Е + w_Н·Н)), потім зона і правило болю.
 * Чиста функція: однакові оцінки завжди дають однаковий результат.
 */
export function calcReadiness(c: CheckinScores, cfg: ReadinessConfig = READINESS_CONFIG): Readiness {
  assertScore('біль', c.pain);
  assertScore('сон', c.sleep);
  assertScore('енергія', c.energy);
  assertScore('настрій', c.mood);

  const w = cfg.weights;
  const raw = 10 * (w.pain * (10 - c.pain) + w.sleep * c.sleep + w.energy * c.energy + w.mood * c.mood);
  // Прибираємо похибку дробових чисел (72.49999… → 72.5) і округлюємо 0,5 вгору.
  const readiness = Math.floor(Math.round(raw * 1e6) / 1e6 + 0.5);

  const baseZone = zoneFor(readiness, cfg);

  let cap: Zone = 'green';
  if (c.pain >= cfg.painRule.redFrom) cap = 'red';
  else if (c.pain >= cfg.painRule.yellowFrom) cap = 'yellow';

  const zone = lower(baseZone, cap);
  return { readiness, baseZone, zone, painRule: zone !== baseZone, configVersion: cfg.version };
}
