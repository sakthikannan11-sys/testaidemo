import { personaFromToken } from '@/lib/personas';
import type { Persona } from '@/lib/personas';

export function requireUser(
  request: Request,
): { ok: true; username: Persona } | { ok: false; status: number; body: { error: string; code: string } } {
  const header = request.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) {
    return { ok: false, status: 401, body: { error: 'Authentication required.', code: 'UNAUTHORIZED' } };
  }
  const username = personaFromToken(match[1]);
  if (!username) {
    return { ok: false, status: 401, body: { error: 'Invalid session.', code: 'UNAUTHORIZED' } };
  }
  return { ok: true, username };
}

export function requireAdmin(
  request: Request,
): { ok: true; username: Persona } | { ok: false; status: number; body: { error: string; code: string } } {
  const user = requireUser(request);
  if (!user.ok) return user;
  if (user.username !== 'admin_user') {
    return { ok: false, status: 403, body: { error: 'Only admin_user can change stock.', code: 'FORBIDDEN' } };
  }
  return user;
}
