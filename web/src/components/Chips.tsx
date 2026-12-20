interface Option<T> {
  value: T;
  label: string;
  /** Повна назва для читача екрана, якщо на кнопці скорочення (Пн → понеділок). */
  title?: string;
}

interface Props<T> {
  label: string;
  options: Option<T>[];
  isOn: (v: T) => boolean;
  onToggle: (v: T) => void;
}

/** Група чипів-перемикачів. Обраний чип — м’ятна заливка і жирний текст (не лише колір), стан у aria-pressed. */
export function Chips<T extends string | number>({ label, options, isOn, onToggle }: Props<T>) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const on = isOn(o.value);
        return (
          <button
            key={String(o.value)}
            type="button"
            className={on ? 'chip on' : 'chip'}
            aria-pressed={on}
            aria-label={o.title}
            onClick={() => onToggle(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
