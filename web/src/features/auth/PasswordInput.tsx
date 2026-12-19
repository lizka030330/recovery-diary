import { useId, useState } from 'react';

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
}

/** Поле пароля з кнопкою «Показати». */
export function PasswordInput({ label, value, onChange, autoComplete }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
        />
        <button type="button" className="ghost" onClick={() => setShown(!shown)} aria-pressed={shown}>
          {shown ? 'Сховати' : 'Показати'}
        </button>
      </div>
    </div>
  );
}
