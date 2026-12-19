import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthShell } from '../features/auth/AuthShell';
import { RedirectIfSignedIn } from '../features/auth/RedirectIfSignedIn';
import { authErrorMessage } from '../features/auth/errors';
import { CODE_LENGTH, RESEND_SECONDS, cleanCode, formatPhone, normalizePhone } from '../features/auth/phone';
import { usePageTitle } from '../lib/usePageTitle';

/**
 * Вхід за номером телефону: номер → код з SMS.
 * Вхід і реєстрація — одна дія: якщо номера ще немає, обліковий запис створюється автоматично.
 * Невидима reCAPTCHA захищає від розсилки SMS ботами (в емуляторі не показується).
 */
export function PhonePage() {
  usePageTitle('Вхід за номером');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const verifier = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => () => verifier.current?.clear(), []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const getVerifier = () => {
    verifier.current ??= new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    return verifier.current;
  };

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    const e164 = normalizePhone(phone);
    if (!e164) {
      setError('Перевір номер телефону — схоже, в ньому помилка.');
      return;
    }
    setBusy(true);
    try {
      const result = await signInWithPhoneNumber(auth, e164, getVerifier());
      setConfirmation(result);
      setSentTo(e164);
      setCode('');
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      verifier.current?.clear();
      verifier.current = null;
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setError(null);
    setBusy(true);
    try {
      await confirmation.confirm(code);
      // Далі RedirectIfSignedIn сам відкриє згоду або «Головну».
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  const changeNumber = () => {
    setConfirmation(null);
    setSentTo(null);
    setCode('');
    setError(null);
  };

  return (
    <RedirectIfSignedIn>
      <AuthShell
        title="Вхід за номером"
        subtitle={
          sentTo
            ? `Ми надіслали SMS з кодом на ${formatPhone(sentTo).replace(/ /g, '\u00A0')}`
            : 'Надішлемо SMS з кодом для входу'
        }
      >
        {!sentTo ? (
          <form onSubmit={sendCode} className="stack" noValidate>
            <label className="field">
              <span>Номер телефону</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+380 99 123 45 67"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoFocus
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="primary" disabled={busy || !phone.trim()}>
              {busy ? 'Надсилаємо…' : 'Отримати код'}
            </button>
          </form>
        ) : (
          <form onSubmit={confirm} className="stack" noValidate>
            <label className="field">
              <span>Код з SMS</span>
              <input
                className="code-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="••••••"
                value={code}
                onChange={(e) => setCode(cleanCode(e.target.value))}
                autoFocus
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="primary" disabled={busy || code.length !== CODE_LENGTH}>
              {busy ? 'Перевіряємо…' : 'Увійти'}
            </button>
            <div className="row-between">
              <button type="button" className="link-button" onClick={changeNumber}>
                Змінити номер
              </button>
              <button
                type="button"
                className="link-button"
                onClick={() => sendCode()}
                disabled={busy || secondsLeft > 0}
              >
                {secondsLeft > 0 ? `Надіслати ще раз (${secondsLeft} с)` : 'Надіслати ще раз'}
              </button>
            </div>
          </form>
        )}
        <div id="recaptcha-container" />
        <p className="center-text">
          <Link to="/login">Інші способи входу</Link>
        </p>
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
