import { NextResponse } from 'next/server';
import { GLITCH_DELAY_MS, RANDOM_ERROR_RATE } from '@/lib/constants';

export async function applyChaos(
  request: Request,
): Promise<{ ok: true; delayMs: number } | { ok: false; response: NextResponse }> {
  const persona = request.headers.get('x-testaidemo-persona');
  const latency = Number(request.headers.get('x-testaidemo-latency') ?? '0');
  const safeLatency = Number.isFinite(latency) && latency > 0 ? Math.min(Math.round(latency), 10000) : 0;
  const delayMs = safeLatency + (persona === 'performance_glitch_user' ? GLITCH_DELAY_MS : 0);

  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  const forceError = request.headers.get('x-testaidemo-force-error') === '1';
  const randomErrors = request.headers.get('x-testaidemo-random-errors') === '1';
  if (forceError || (randomErrors && Math.random() < RANDOM_ERROR_RATE)) {
    return { ok: false, response: json({ error: 'Internal Server Error', code: 'CHAOS_500' }, 500, delayMs) };
  }

  return { ok: true, delayMs };
}

export function json(data: unknown, status = 200, delayMs = 0) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'x-testaidemo-delayed-ms': String(delayMs),
    },
  });
}

export async function readJson(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; message: string }> {
  try {
    return { ok: true, data: await request.json() };
  } catch {
    return { ok: false, message: 'Request body must be JSON.' };
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
