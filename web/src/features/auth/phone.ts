/**
 * Приводить номер телефону до міжнародного формату E.164 (+380XXXXXXXXX),
 * якого вимагає Firebase. Приймає звичні українські записи:
 * 0991234567, 099 123 45 67, (099) 123-45-67, 380991234567, +380 99 123 45 67.
 * Номер іншої країни треба вводити з «+». Повертає null, якщо номер некоректний.
 */
export function normalizePhone(input: string): string | null {
  const raw = input.trim();
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) {
    if (digits.startsWith('380')) return digits.length === 12 ? `+${digits}` : null;
    return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
  }
  if (digits.length === 12 && digits.startsWith('380')) return `+${digits}`;
  if (digits.length === 10 && digits.startsWith('0')) return `+38${digits}`;
  if (digits.length === 9 && !digits.startsWith('0')) return `+380${digits}`;
  return null;
}

/** +380991234567 → +380 99 123 45 67 (для показу людині). */
export function formatPhone(e164: string): string {
  const m = /^\+380(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(e164);
  return m ? `+380 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : e164;
}

export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 60;

/** Лишає в коді з SMS тільки цифри (люди часто вставляють «123 456»). */
export const cleanCode = (v: string) => v.replace(/\D/g, '').slice(0, CODE_LENGTH);
