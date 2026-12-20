import { useEffect } from 'react';

interface Props {
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
  /** Скільки показувати, мс. */
  duration?: number;
}

/** Коротке повідомлення внизу екрана з необов'язковою дією («Повернути»). */
export function Toast({ text, actionLabel, onAction, onClose, duration = 8000 }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  return (
    <div className="toast" role="status">
      <span>{text}</span>
      {actionLabel && onAction && (
        <button type="button" className="toast-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
      <button type="button" className="toast-close" aria-label="Закрити" onClick={onClose}>
        ×
      </button>
    </div>
  );
}
