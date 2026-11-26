import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';

export const COOKIE = 'seypr_admin';
const MAX_AGE = 60 * 60 * 8; // 8 horas

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('Falta SESSION_SECRET (mínimo 16 caracteres) en las variables de entorno.');
  return s;
};

const sign = (value: string) => crypto.createHmac('sha256', secret()).update(value).digest('hex');

const safeEqual = (a: string, b: string) => {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
};

export function checkPassword(input: string) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) throw new Error('Falta ADMIN_PASSWORD en las variables de entorno.');
  return safeEqual(input, pass);
}

export function startSession(cookies: AstroCookies, secure: boolean) {
  const expires = Date.now() + MAX_AGE * 1000;
  const payload = `${expires}.${crypto.randomBytes(8).toString('hex')}`;
  cookies.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure,
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function endSession(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

export function isLoggedIn(cookies: AstroCookies) {
  const raw = cookies.get(COOKIE)?.value;
  if (!raw) return false;
  const i = raw.lastIndexOf('.');
  if (i < 0) return false;
  const payload = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  return Number(payload.split('.')[0]) > Date.now();
}

// Freno simple contra adivinar la contraseña: 5 intentos fallidos por IP cada 15 minutos.
const attempts = new Map<string, { n: number; until: number }>();
export function tooManyAttempts(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.n >= 5 && a.until > Date.now();
}
export function recordFailure(ip: string) {
  const a = attempts.get(ip);
  if (!a || a.until < Date.now()) attempts.set(ip, { n: 1, until: Date.now() + 15 * 60 * 1000 });
  else a.n++;
}
export function clearFailures(ip: string) {
  attempts.delete(ip);
}
