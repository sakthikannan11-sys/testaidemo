import { requireAdmin } from '@/server/auth';
import { applyChaos, isRecord, json, readJson } from '@/server/http';
import { adjustStock } from '@/server/stock';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const auth = requireAdmin(request);
  if (!auth.ok) return json(auth.body, auth.status, chaos.delayMs);

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);
  if (!isRecord(body.data)) return json({ error: 'Request body must be JSON.', code: 'BAD_JSON' }, 400, chaos.delayMs);

  const slug = typeof body.data.slug === 'string' ? body.data.slug.trim() : '';
  const delta = body.data.delta;
  if (!slug || typeof delta !== 'number') {
    return json({ error: 'Provide a product slug and a whole-number delta.', code: 'INVALID_ADJUSTMENT' }, 400, chaos.delayMs);
  }

  const result = adjustStock(slug, delta);
  if (!result.ok) return json({ error: result.error, code: result.code }, result.status, chaos.delayMs);

  return json({ product: result.product, previous: result.previous, stock: result.product.stock }, 200, chaos.delayMs);
}
