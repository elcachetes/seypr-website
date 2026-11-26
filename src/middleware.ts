import { defineMiddleware } from 'astro:middleware';
import { isLoggedIn } from './lib/auth';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Host con el que el navegador llegó (directo o a través de un proxy). */
function requestHost(req: Request) {
  const fwd = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  return (fwd || req.headers.get('host') || '').toLowerCase();
}

/** Bloquea formularios enviados desde otro sitio (CSRF): el Origin debe coincidir con el Host. */
function sameOrigin(req: Request) {
  const src = req.headers.get('origin') || req.headers.get('referer');
  if (!src) return false;
  try {
    return new URL(src).host.toLowerCase() === requestHost(req);
  } catch {
    return false;
  }
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname.replace(/\/+$/, '') || '/';
  const isAdmin = p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/admin/');
  const isLogin = p === '/admin/login';

  if (isAdmin) {
    if (!SAFE.has(ctx.request.method) && !sameOrigin(ctx.request)) {
      return new Response('Solicitud bloqueada: origen no permitido.', { status: 403 });
    }
    if (!isLogin && !isLoggedIn(ctx.cookies)) {
      if (p.startsWith('/api/')) return new Response('No autorizado', { status: 401 });
      return ctx.redirect('/admin/login');
    }
  }

  const res = await next();
  if (isAdmin) {
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('X-Frame-Options', 'DENY');
  }
  return res;
});
