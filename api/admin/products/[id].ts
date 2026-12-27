import { attachCategories, readStoreState, verifyAdminToken, writeStoreState } from '../../_store.js';

export default async function handler(
  req: {
    method?: string;
    query?: { id?: string };
    headers?: { authorization?: string };
    body?: Record<string, unknown>;
  },
  res: { status: (c: number) => { json: (b: unknown) => void } }
) {
  if (!verifyAdminToken(req.headers?.authorization)) return res.status(401).json({ message: 'unauthorized' });

  const id = Number(req.query?.id);
  const state = await readStoreState();
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ message: 'not_found' });

  if (req.method === 'DELETE') {
    state.products.splice(idx, 1);
    await writeStoreState(state);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    const body = req.body || {};
    const existing = state.products[idx];
    state.products[idx] = {
      ...existing,
      category_id: body.category_id ? Number(body.category_id) : existing.category_id,
      title_ar: body.title_ar ? String(body.title_ar) : existing.title_ar,
      title_en: body.title_en ? String(body.title_en) : existing.title_en,
      description_ar: body.description_ar ? String(body.description_ar) : existing.description_ar,
      description_en: body.description_en ? String(body.description_en) : existing.description_en,
      badge_ar: body.badge_ar !== undefined ? (String(body.badge_ar) || null) : existing.badge_ar,
      badge_en: body.badge_en !== undefined ? (String(body.badge_en) || null) : existing.badge_en,
      sizes_ar: body.sizes_ar !== undefined ? (String(body.sizes_ar) || null) : existing.sizes_ar,
      sizes_en: body.sizes_en !== undefined ? (String(body.sizes_en) || null) : existing.sizes_en,
      price: body.price !== undefined ? (body.price === '' || body.price === null ? null : Number(body.price)) : existing.price,
      image_url: body.image_url ? String(body.image_url) : existing.image_url,
      source_post_url: body.source_post_url !== undefined ? (String(body.source_post_url) || null) : existing.source_post_url,
      is_active: body.is_active !== undefined ? body.is_active !== '0' && body.is_active !== false : existing.is_active,
    };
    await writeStoreState(state);
    const enriched = attachCategories(state).find((p) => p.id === id);
    return res.status(200).json({ product: enriched });
  }

  return res.status(405).json({ message: 'method_not_allowed' });
}
