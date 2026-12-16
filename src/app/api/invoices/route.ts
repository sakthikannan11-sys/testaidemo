import { NextResponse } from 'next/server';
import { parseOrder, renderInvoice } from '@/lib/invoice';
import { requireUser } from '@/server/auth';
import { applyChaos, json, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const user = requireUser(request);
  if (!user.ok) return json(user.body, user.status, chaos.delayMs);

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);

  const order = parseOrder(body.data);
  if (!order) return json({ error: 'Invoice payload is incomplete.', code: 'INVALID_INVOICE' }, 400, chaos.delayMs);

  return new NextResponse(renderInvoice(order), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="invoice-${order.id}.txt"`,
      'Cache-Control': 'no-store',
      'x-testaidemo-delayed-ms': String(chaos.delayMs),
    },
  });
}
