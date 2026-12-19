import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { signInAnonymously } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { paths, type Share } from '@r5/shared';
import { auth, db } from '../lib/firebase';

type Status = { kind: 'loading' } | { kind: 'closed' } | { kind: 'open'; label: string; ownerUid: string };

/**
 * ЗАГЛУШКА перегляду за посиланням (ФВ-18, «Архітектура», розділ 7):
 * анонімний вхід → читання shares/{token} → дозвіл viewerGrants. Екран прогресу — на кроці 5.
 */
export function ViewerPage() {
  const { token = '' } = useParams();
  const [status, setStatus] = useState<Status>({ kind: 'loading' });

  useEffect(() => {
    (async () => {
      try {
        const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
        const snap = await getDoc(doc(db, paths.share(token)));
        if (!snap.exists()) return setStatus({ kind: 'closed' });
        const share = snap.data() as Share<unknown>;
        await setDoc(doc(db, paths.viewerGrant(user.uid)), {
          token,
          ownerUid: share.ownerUid,
          createdAt: serverTimestamp(),
        });
        setStatus({ kind: 'open', label: share.label, ownerUid: share.ownerUid });
      } catch {
        setStatus({ kind: 'closed' });
      }
    })();
  }, [token]);

  if (status.kind === 'loading') return <p className="center muted">Перевіряємо посилання…</p>;
  if (status.kind === 'closed') {
    return (
      <main className="screen narrow">
        <h1>Доступ закрито</h1>
        <p className="muted">Посилання недійсне, прострочене або вимкнене власником.</p>
      </main>
    );
  }
  return (
    <main className="screen narrow">
      <h1>Перегляд прогресу</h1>
      <p className="muted">Посилання «{status.label}» · лише перегляд</p>
      <p className="placeholder">[Тут будуть рівень готовності, графіки і виконання вправ]</p>
    </main>
  );
}
