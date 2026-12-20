import { useState, type FormEvent } from 'react';
import {
  ALL_DAYS,
  DAY_SHORT,
  EXERCISE_LIMITS as L,
  SLOT_LABELS,
  UNIT_LABELS,
  formatDays,
  toggleDay,
  toggleSlot,
  validateExerciseDraft,
  type ExerciseDraft,
  type ExerciseErrors,
  type IsoWeekday,
  type Slot,
  type Unit,
} from '@r5/shared';
import { Stepper } from '../../components/Stepper';
import { Chips } from '../../components/Chips';

const DAY_FULL: Record<IsoWeekday, string> = {
  1: 'понеділок',
  2: 'вівторок',
  3: 'середа',
  4: 'четвер',
  5: 'пʼятниця',
  6: 'субота',
  7: 'неділя',
};
const UNITS: Unit[] = ['reps', 'sec', 'min'];
const SLOTS: Slot[] = ['any', 'morning', 'evening'];

interface Props {
  initial: ExerciseDraft;
  submitLabel: string;
  /** «Скасувати» — для редагування; у новій вправі не показується. */
  onCancel?: () => void;
  /** Зберігає вправу; помилку (текст) показує форма. */
  onSubmit: (draft: ExerciseDraft) => Promise<void>;
}

/** Форма вправи (ФВ-04): обов'язкова лише назва, решта має значення за замовчуванням. */
export function ExerciseForm({ initial, submitLabel, onCancel, onSubmit }: Props) {
  const [d, setD] = useState<ExerciseDraft>(initial);
  const [errors, setErrors] = useState<ExerciseErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof ExerciseDraft>(k: K, v: ExerciseDraft[K]) => {
    setD((prev) => ({ ...prev, [k]: v }));
    if (errors[k as keyof ExerciseErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const everyDay = d.days.length === 7;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateExerciseDraft(d);
    setErrors(found);
    setSaveError(null);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      document.getElementById(`ex-${firstBad}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSubmit(d);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Не вдалося зберегти. Спробуй ще раз.');
      setBusy(false);
    }
  }

  const err = (k: keyof ExerciseErrors) =>
    errors[k] ? (
      <p className="error small" id={`ex-${k}-error`} role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form className="stack ex-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="ex-name" className="caps">
          Назва
        </label>
        <input
          id="ex-name"
          type="text"
          value={d.name}
          maxLength={L.nameMax}
          autoComplete="off"
          placeholder="Наприклад, присідання"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'ex-name-error' : undefined}
          onChange={(e) => set('name', e.target.value)}
        />
        {err('name')}
      </div>

      <fieldset className="group">
        <legend className="caps">Підходи × обсяг</legend>
        <div className="dose">
          <Stepper
            id="ex-sets"
            label="Підходи"
            value={d.sets}
            min={L.setsMin}
            max={L.setsMax}
            onChange={(v) => set('sets', v)}
          />
          <span className="times" aria-hidden="true">
            ×
          </span>
          <Stepper
            id="ex-amount"
            label="Обсяг підходу"
            value={d.amount}
            min={L.amountMin}
            max={L.amountMax}
            onChange={(v) => set('amount', v)}
          />
        </div>
        {err('sets')}
        {err('amount')}
        <div className="chips" role="radiogroup" aria-label="Одиниця">
          {UNITS.map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={d.unit === u}
              className={d.unit === u ? 'chip on' : 'chip'}
              onClick={() => set('unit', u)}
            >
              {UNIT_LABELS[u]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="group" id="ex-slots" tabIndex={-1}>
        <legend className="caps">Коли</legend>
        <Chips
          label="Коли виконувати"
          options={SLOTS.map((s) => ({ value: s, label: SLOT_LABELS[s] }))}
          isOn={(s) => d.slots.includes(s)}
          onToggle={(s) => set('slots', toggleSlot(d.slots, s))}
        />
        <p className="muted small">Ранок і вечір разом — вправа двічі на день.</p>
        {err('slots')}
      </fieldset>

      <fieldset className="group" id="ex-days" tabIndex={-1}>
        <legend className="caps">Дні</legend>
        <div className="days">
          <Chips
            label="Дні тижня"
            options={ALL_DAYS.map((x) => ({ value: x, label: DAY_SHORT[x], title: DAY_FULL[x] }))}
            isOn={(x) => d.days.includes(x)}
            // Коли обрано «щодня», дотик до дня означає «лише цей день»; далі дні вмикаються по одному.
            onToggle={(x) => set('days', everyDay ? [x] : toggleDay(d.days, x))}
          />
        </div>
        {everyDay ? (
          <p className="muted small">Щодня. Натисни день, щоб обрати окремі дні.</p>
        ) : (
          <p className="muted small">
            {formatDays(d.days)}.{' '}
            <button type="button" className="link inline" onClick={() => set('days', [...ALL_DAYS])}>
              Повернути «щодня»
            </button>
          </p>
        )}
        {err('days')}
      </fieldset>

      <div className="field">
        <label htmlFor="ex-note" className="caps">
          Нотатка фахівця
        </label>
        <textarea
          id="ex-note"
          rows={2}
          value={d.note}
          placeholder="Наприклад, повільно, коліна не за носки"
          aria-invalid={!!errors.note}
          onChange={(e) => set('note', e.target.value)}
        />
        {d.note.length > L.noteMax - 50 && (
          <span className="muted small counter">
            {d.note.trim().length} / {L.noteMax}
          </span>
        )}
        {err('note')}
      </div>

      <div className="field">
        <label htmlFor="ex-videoUrl" className="caps">
          Посилання на відео
        </label>
        <input
          id="ex-videoUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          value={d.videoUrl}
          placeholder="Необовʼязково, https://youtu.be/…"
          aria-invalid={!!errors.videoUrl}
          aria-describedby={errors.videoUrl ? 'ex-videoUrl-error' : undefined}
          onChange={(e) => set('videoUrl', e.target.value)}
        />
        {err('videoUrl')}
      </div>

      {saveError && (
        <p className="error" role="alert">
          {saveError}
        </p>
      )}
      <div className="ex-actions">
        <button type="submit" className="primary" disabled={busy || !d.name.trim()}>
          {busy ? 'Зберігаю…' : submitLabel}
        </button>
        {!d.name.trim() && <p className="muted small">Кнопка стане активною після введення назви</p>}
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={busy}>
            Скасувати
          </button>
        )}
      </div>
    </form>
  );
}
