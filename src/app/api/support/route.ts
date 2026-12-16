import { applyChaos, isRecord, json, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';

const TOPICS = ['order', 'payment', 'automation', 'other'] as const;
const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,79}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createTicketId(): string {
  const time = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `TCK-${time}${suffix}`;
}

export async function POST(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const body = await readJson(request);
  if (!body.ok) return json({ error: body.message, code: 'BAD_JSON' }, 400, chaos.delayMs);
  if (!isRecord(body.data)) return json({ error: 'Request body must be JSON.', code: 'BAD_JSON' }, 400, chaos.delayMs);

  const name = typeof body.data.name === 'string' ? body.data.name.trim() : '';
  const email = typeof body.data.email === 'string' ? body.data.email.trim() : '';
  const topic = typeof body.data.topic === 'string' ? body.data.topic.trim() : '';
  const message = typeof body.data.message === 'string' ? body.data.message.trim() : '';
  const fields: Record<string, string> = {};

  if (!NAME_PATTERN.test(name)) fields.name = 'Enter your name.';
  if (!EMAIL_PATTERN.test(email) || email.length > 120) fields.email = 'Enter a valid email address.';
  if (!(TOPICS as readonly string[]).includes(topic)) fields.topic = 'Select a topic.';
  if (message.length < 10 || message.length > 1000) fields.message = 'Enter a message between 10 and 1000 characters.';

  if (Object.keys(fields).length > 0) {
    return json({ error: 'Please correct the highlighted fields.', code: 'VALIDATION_ERROR', fields }, 400, chaos.delayMs);
  }

  return json(
    { ticketId: createTicketId(), message: 'Support request received.' },
    201,
    chaos.delayMs,
  );
}
