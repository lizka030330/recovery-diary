import type { ReactNode } from 'react';

/** Спільна рамка екранів входу: логотип, заголовок, вміст. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="screen narrow auth">
      <img src="/icons/icon-192.png" alt="Р5" width={64} height={64} className="auth-logo" />
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
      {children}
    </main>
  );
}
