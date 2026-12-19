import { describe, expect, it } from 'vitest';
import { detectInstallMode } from './install';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';

describe('detectInstallMode', () => {
  const base = { standalone: false, hasPrompt: false, maxTouchPoints: 0 };
  it('встановлений застосунок нічого не пропонує', () => {
    expect(detectInstallMode({ ...base, standalone: true, userAgent: IPHONE })).toBe('installed');
  });
  it('Android з подією браузера — кнопка «Встановити»', () => {
    expect(detectInstallMode({ ...base, hasPrompt: true, userAgent: ANDROID })).toBe('prompt');
  });
  it('iPhone — інструкція для Safari', () => {
    expect(detectInstallMode({ ...base, userAgent: IPHONE })).toBe('ios');
  });
  it('iPad, що представляється як Mac, теж iOS', () => {
    expect(detectInstallMode({ ...base, userAgent: IPAD, maxTouchPoints: 5 })).toBe('ios');
  });
  it('Mac без сенсорного екрана — через меню браузера', () => {
    expect(detectInstallMode({ ...base, userAgent: IPAD })).toBe('manual');
  });
});
