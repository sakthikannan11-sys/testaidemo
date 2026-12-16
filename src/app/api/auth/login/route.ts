import { isPersona, profileFor, tokenFor } from '@/lib/personas';
import { applyChaos, isRecord, json, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);
  if (!isRecord(body.data)) return json({ error: 'Request body must be JSON.', code: 'BAD_JSON' }, 400, chaos.delayMs);

  const username = typeof body.data.username === 'string' ? body.data.username.trim() : '';
  const password = typeof body.data.password === 'string' ? body.data.password : '';
  if (!username || !password) {
    return json({ error: 'Username and password are required.', code: 'MISSING_CREDENTIALS' }, 400, chaos.delayMs);
  }

  const profile = profileFor(username);
  if (!profile || !isPersona(username) || password !== profile.password) {
    return json({ error: 'Username and password do not match.', code: 'INVALID_CREDENTIALS' }, 401, chaos.delayMs);
  }

  if (username === 'locked_out_user') {
    return json({ error: 'Sorry, this user has been locked out.', code: 'LOCKED_OUT' }, 403, chaos.delayMs);
  }

  return json(
    { username, token: tokenFor(username), displayName: profile.displayName },
    200,
    chaos.delayMs,
  );
}
