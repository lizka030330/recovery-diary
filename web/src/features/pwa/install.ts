import { useSyncExternalStore } from 'react';

/** Подія Chrome/Edge/Android, яка дозволяє показати власну кнопку «Встановити». */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// Подія приходить одразу після завантаження, тому слухаємо її на рівні модуля.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    emit();
  });
}

export type InstallMode =
  | 'installed' // уже відкрито як встановлений застосунок
  | 'prompt' // браузер дозволяє встановити однією кнопкою (Android, Chrome, Edge)
  | 'ios' // iPhone/iPad: лише вручну через «Поділитися → На початковий екран»
  | 'manual'; // інші браузери: через меню браузера

export function detectInstallMode(opts: {
  standalone: boolean;
  hasPrompt: boolean;
  userAgent: string;
  maxTouchPoints: number;
}): InstallMode {
  if (opts.standalone) return 'installed';
  if (opts.hasPrompt) return 'prompt';
  const ua = opts.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && opts.maxTouchPoints > 1);
  return iOS ? 'ios' : 'manual';
}

const isStandalone = () =>
  installed ||
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const snapshot = () =>
  detectInstallMode({
    standalone: isStandalone(),
    hasPrompt: !!deferred,
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
  });

export function useInstall() {
  const mode = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    snapshot,
    () => 'manual' as InstallMode,
  );
  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    emit();
  };
  return { mode, install };
}
