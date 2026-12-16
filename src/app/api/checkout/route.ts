import { applyChaos, json, readJson } from '@/server/http';
import { requireUser } from '@/server/auth';
import { buildOrder } from '@/server/checkout';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const user = requireUser(request);
  if (!user.ok) return json(user.body, user.status, chaos.delayMs);

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);

  const result = buildOrder(body.data, user.username);
  if (!result.ok) return json(result.body, result.status, chaos.delayMs);
  return json({ order: result.order }, 201, chaos.delayMs);
}
