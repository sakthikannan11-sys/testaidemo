import { DEMO_PASSWORD } from '@/lib/constants';
import { PERSONAS, tokenFor } from '@/lib/personas';
import { applyChaos, json } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  return json(
    {
      password: DEMO_PASSWORD,
      personas: PERSONAS.map((persona) => ({
        username: persona.username,
        displayName: persona.displayName,
        summary: persona.summary,
        token: persona.username === 'locked_out_user' ? null : tokenFor(persona.username),
      })),
    },
    200,
    chaos.delayMs,
  );
}
