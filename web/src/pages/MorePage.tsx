import { Link } from 'react-router';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../app/auth';
import { formatPhone } from '../features/auth/phone';
import { InstallCard } from '../features/pwa/InstallCard';

/** «Ще»: обліковий запис і дані. Посилання для перегляду, нагадування і видалення — на наступних кроках. */
export function MorePage() {
  const { user } = useAuth();
  const via = (id: string) => user?.providerData.some((p) => p.providerId === id);
  const method = via('google.com') ? 'Вхід через Google' : via('phone') ? 'Вхід за номером телефону' : 'Вхід через пошту і пароль';
  return (
    <section className="stack">
      <h1>Ще</h1>
      <div className="card">
        <div className="muted">Обліковий запис</div>
        <div>{user?.email ?? (user?.phoneNumber && formatPhone(user.phoneNumber))}</div>
        <div className="muted small">{method}</div>
      </div>
      <InstallCard />
      <Link to="/privacy" className="button">
        Як ми використовуємо дані
      </Link>
      <p className="placeholder">[Посилання для реабілітолога і близьких · Нагадування · Видалити мої дані]</p>
      <button onClick={() => signOut(auth)}>Вийти</button>
    </section>
  );
}
