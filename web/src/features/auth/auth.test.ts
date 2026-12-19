import { describe, expect, it } from 'vitest';
import { authErrorMessage } from './errors';
import { isEmail, validatePasswordChange, validateRegistration } from './validation';

describe('authErrorMessage', () => {
  it('неправильний пароль і неіснуючий користувач дають однакове повідомлення', () => {
    const a = authErrorMessage({ code: 'auth/wrong-password' });
    expect(a).toBe(authErrorMessage({ code: 'auth/user-not-found' }));
    expect(a).toBe(authErrorMessage({ code: 'auth/invalid-credential' }));
  });
  it('закрите вікно Google — без повідомлення', () => {
    expect(authErrorMessage({ code: 'auth/popup-closed-by-user' })).toBeNull();
  });
  it('невідома помилка — загальний текст українською', () => {
    expect(authErrorMessage(new Error('x'))).toMatch(/Спробуй ще раз/);
  });
});

describe('validateRegistration', () => {
  it('перевіряє пошту, довжину пароля і збіг паролів', () => {
    expect(isEmail(' a@b.ua ')).toBe(true);
    expect(validateRegistration('ab.ua', '12345678', '12345678')).toMatch(/пошти/);
    expect(validateRegistration('a@b.ua', '1234567', '1234567')).toMatch(/8 символів/);
    expect(validateRegistration('a@b.ua', '12345678', '12345679')).toMatch(/не збігаються/);
    expect(validateRegistration('a@b.ua', '12345678', '12345678')).toBeNull();
  });
});

describe('зміна пароля', () => {
  it('вимагає поточний пароль', () => {
    expect(validatePasswordChange('', 'новийпароль', 'новийпароль')).toMatch(/поточний/);
  });
  it('новий пароль щонайменше 8 символів', () => {
    expect(validatePasswordChange('старий123', 'коротк', 'коротк')).toMatch(/8/);
  });
  it('новий має відрізнятися від старого', () => {
    expect(validatePasswordChange('однаковий1', 'однаковий1', 'однаковий1')).toMatch(/відрізнятися/);
  });
  it('паролі мають збігатися', () => {
    expect(validatePasswordChange('старий123', 'новийпароль', 'новийпарол')).toMatch(/не збігаються/);
  });
  it('усе гаразд', () => {
    expect(validatePasswordChange('старий123', 'новийпароль', 'новийпароль')).toBeNull();
  });
});
