// Redirige de vuelta al panel, a la pestaña correcta, con un mensaje.
export function back(
  redirect: (path: string, status?: 301 | 302 | 303 | 307 | 308) => Response,
  tab: string,
  msg = '',
  error = false,
) {
  const q = new URLSearchParams({ tab });
  if (msg) q.set(error ? 'err' : 'ok', msg);
  return redirect(`/admin?${q}`, 303);
}
