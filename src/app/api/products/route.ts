import { parseCatalogQuery, queryCatalog } from '@/lib/catalog';
import { applyChaos, json } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const url = new URL(request.url);
  const result = queryCatalog(parseCatalogQuery(url.searchParams));
  return json(result, 200, chaos.delayMs);
}
