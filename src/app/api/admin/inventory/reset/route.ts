import { applyChaos, json } from '@/server/http';
import { resetStock } from '@/server/stock';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;
  resetStock();
  return json({ ok: true }, 200, chaos.delayMs);
}
