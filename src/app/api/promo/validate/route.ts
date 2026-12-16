import { normalizePromo, promoError } from '@/lib/pricing';
import { SAVE_PROMO } from '@/lib/constants';
import { formatAmount } from '@/lib/format';
import { applyChaos, isRecord, json, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);
  if (!isRecord(body.data) || typeof body.data.code !== 'string' || !body.data.code.trim()) {
    return json({ error: 'Enter a promo code.', code: 'PROMO_REQUIRED' }, 400, chaos.delayMs);
  }

  const code = normalizePromo(body.data.code);
  const message = promoError(code);
  if (message) {
    return json(
      { error: message, code: code === 'EXPIRED' ? 'PROMO_EXPIRED' : 'PROMO_UNKNOWN', field: 'promoCode' },
      400,
      chaos.delayMs,
    );
  }

  const subtotalCents = Number(body.data.subtotalCents ?? 0);
  const safeSubtotal = Number.isFinite(subtotalCents) && subtotalCents > 0 ? Math.round(subtotalCents) : 0;
  const discountCents = code === SAVE_PROMO ? Math.round(safeSubtotal * 0.1) : 0;

  return json(
    {
      code,
      description: '10% off your subtotal',
      discountCents,
      discount: formatAmount(discountCents),
    },
    200,
    chaos.delayMs,
  );
}
