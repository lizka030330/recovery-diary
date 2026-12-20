import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { signOut } from 'firebase/auth';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CONSENT_VERSION, paths } from '@r5/shared';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../app/auth';
import { CONSENT_TEXT, DATA_SUMMARY, DISCLAIMER } from '../features/consent/texts';
import { usePageTitle } from '../lib/usePageTitle';

/** Дисклеймер і згода (ФВ-02, US-01). Галочка не стоїть за замовчуванням; без неї «Продовжити» неактивна. */
export function OnboardingPage() {
  usePageTitle('Згода');
  const { user, profile } = useAuth();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (profile?.consent?.version === CONSENT_VERSION) return <Navigate to="/" replace />;

  const accept = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      await updateDoc(doc(db, paths.user(user.uid)), {
        consent: { version: CONSENT_VERSION, acceptedAt: serverTimestamp() },
      });
    } catch {
      setError('Не вдалося зберегти згоду. Перевір з’єднання і спробуй ще раз.');
      setBusy(false);
    }
  };

  return (
    <main className="screen narrow onboarding">
      <h1>Перш ніж почати</h1>
      <section className="card" aria-labelledby="c-disclaimer">
        <h2 id="c-disclaimer">Я щоденник, а не лікар</h2>
        {DISCLAIMER.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
      <section className="card" aria-labelledby="c-data">
        <h2 id="c-data">Твої дані — твої</h2>
        <p>{DATA_SUMMARY}</p>
      </section>
      <label className="consent">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        <span>{CONSENT_TEXT}</span>
      </label>
      <Link to="/privacy" className="small-link">
        Детальніше про дані
      </Link>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={!checked || busy} onClick={accept}>
        {busy ? 'Зберігаємо…' : 'Почати шлях'}
      </button>
      {!checked && <p className="muted small center-text">Познач згоду, щоб продовжити</p>}
      <button className="link" onClick={() => signOut(auth)}>
        Вийти
      </button>
    </main>
  );
}
