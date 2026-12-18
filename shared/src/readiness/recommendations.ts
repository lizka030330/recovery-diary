import type { Zone } from '../types.js';

/** Шаблонні рекомендації для зон (документ «Формула», таблиця 2). */
export const ZONE_TEXT: Record<Zone, { title: string; recommendation: string }> = {
  green: { title: 'Зелена зона', recommendation: 'Можна виконувати програму в повну силу.' },
  yellow: {
    title: 'Жовта зона',
    recommendation: 'Сьогодні краще легше: менше повторень або довші паузи, у межах твоєї програми.',
  },
  red: {
    title: 'Червона зона',
    recommendation:
      'Сьогодні день відпочинку. Якщо біль сильний або незвичний, звернися до свого реабілітолога.',
  },
};

export const PAIN_RULE_NOTE = 'Зону знижено через сильний біль';
