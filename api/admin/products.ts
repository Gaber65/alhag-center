import { attachCategories, readStoreState, verifyAdminToken, writeStoreState } from '../_store.js';

export default async function handler(
  req: { method?: string; headers?: { authorization?: string }; body?: Record<string, unknown> },
  res: { status: (c: number) => { json: (b: unknown) => void } }
) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'method_not_allowed' });
  if (!verifyAdminToken(req.headers?.authorization)) return res.status(401).json({ message: 'unauthorized' });

  const state = await readStoreState();
  const body = req.body || {};
  const nextId = state.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  const created = {
    id: nextId,
    category_id: Number(body.category_id || 1),
    title_ar: String(body.title_ar || ''),
    title_en: String(body.title_en || ''),
    description_ar: String(body.description_ar || ''),
    description_en: String(body.description_en || ''),
    badge_ar: body.badge_ar ? String(body.badge_ar) : null,
    badge_en: body.badge_en ? String(body.badge_en) : null,
    sizes_ar: body.sizes_ar ? String(body.sizes_ar) : null,
    sizes_en: body.sizes_en ? String(body.sizes_en) : null,
    price: body.price !== undefined && body.price !== '' && body.price !== null ? Number(body.price) : null,
    image_url: String(body.image_url || '/images/products/bridal-turkish-towels.jpg'),
    source_post_url: body.source_post_url ? String(body.source_post_url) : null,
    is_featured: true,
    is_active: body.is_active !== '0' && body.is_active !== false,
    sort_order: nextId,
  };

  state.products.unshift(created);
  await writeStoreState(state);

  const enriched = attachCategories(state).find((p) => p.id === nextId);
  return res.status(201).json({ product: enriched });
}
