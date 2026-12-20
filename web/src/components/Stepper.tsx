import { useState } from 'react';
import { clampInt } from '@r5/shared';

interface Props {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}

/**
 * Число з кнопками «–» і «+» (ФВ-04). Велика ціль для пальця; число можна й надрукувати.
 * Під час набору поле може бути порожнім — значення застосовується, щойно воно стає числом.
 */
export function Stepper({ id, label, value, min, max, onChange }: Props) {
  const [text, setText] = useState(String(value));
  // Кнопки «–/+» змінюють значення ззовні — показуємо його в полі.
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    setShown(value);
    setText(String(value));
  }

  const commit = (raw: string) => {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n)) onChange(clampInt(n, min, max));
    else setText(String(value));
  };

  return (
    <div className="stepper">
      <label htmlFor={id}>{label}</label>
      <div className="stepper-row">
        <button
          type="button"
          aria-label={`${label}: менше`}
          disabled={value <= min}
          onClick={() => onChange(clampInt(value - 1, min, max))}
        >
          –
        </button>
        <input
          id={id}
          inputMode="numeric"
          pattern="[0-9]*"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 3))}
          onBlur={(e) => commit(e.target.value)}
        />
        <button
          type="button"
          aria-label={`${label}: більше`}
          disabled={value >= max}
          onClick={() => onChange(clampInt(value + 1, min, max))}
        >
          +
        </button>
      </div>
    </div>
  );
}
