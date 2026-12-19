import { applyChaos, json } from '@/server/http';
import { getLiveProduct, listProducts } from '@/server/stock';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: Context) {
  const chaos = await applyChaos(request);
  if (!chaos.ok) return chaos.response;

  const { slug } = await context.params;
  const product = getLiveProduct(slug);
  if (!product) {
    return json({ error: 'Product not found.', code: 'NOT_FOUND' }, 404, chaos.delayMs);
  }

  const related = listProducts().filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 3);
  return json({ product, related }, 200, chaos.delayMs);
}
