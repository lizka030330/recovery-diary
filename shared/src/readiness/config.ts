/**
 * Конфігурація формули «Рівня готовності».
 * Версія 0.1 — попередні робочі значення для розробки. Остаточні ваги й пороги
 * (версія 1.0) встановлюються за інтерв'ю з реабілітологами.
 */
export interface ReadinessConfig {
  version: string;
  weights: { pain: number; sleep: number; energy: number; mood: number };
  /** Нижні межі зон: Р ≥ green — зелена, Р ≥ yellow — жовта, інакше червона. */
  thresholds: { green: number; yellow: number };
  /** Правило болю: біль ≥ redFrom — червона зона, біль ≥ yellowFrom — не вище жовтої. */
  painRule: { redFrom: number; yellowFrom: number };
}

export const READINESS_CONFIG: ReadinessConfig = {
  version: '0.1',
  weights: { pain: 0.25, sleep: 0.25, energy: 0.25, mood: 0.25 },
  thresholds: { green: 70, yellow: 40 },
  painRule: { redFrom: 7, yellowFrom: 5 },
};
