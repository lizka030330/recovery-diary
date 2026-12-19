import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { paths, type UserProfile } from '@r5/shared';
import { auth, db } from '../lib/firebase';
import { useDocData } from '../lib/hooks';

interface AuthState {
  user: User | null;
  /** Профіль users/{uid}; null — ще не створено. */
  profile: UserProfile<unknown> | null;
  loading: boolean;
}

const Ctx = createContext<AuthState>({ user: null, profile: null, loading: true });

/** Під час першого входу створює профіль з часовим поясом браузера і без згоди. */
async function ensureProfile(user: User) {
  const ref = doc(db, paths.user(user.uid));
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    createdAt: serverTimestamp(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    consent: null,
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        if (u && !u.isAnonymous) await ensureProfile(u).catch(console.error);
        setUser(u);
        setReady(true);
      }),
    [],
  );

  const owner = user && !user.isAnonymous ? user : null;
  const profile = useDocData<UserProfile<unknown>>(owner ? paths.user(owner.uid) : null);

  return (
    <Ctx.Provider value={{ user, profile: profile.data, loading: !ready || (!!owner && profile.loading) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
