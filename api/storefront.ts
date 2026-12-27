import { attachCategories, readStoreState } from './_store.js';

export default async function handler(_req: unknown, res: { status: (c: number) => { json: (b: unknown) => void } }) {
  const state = await readStoreState();
  const activeCategories = state.categories.filter((c) => c.is_active);
  const activeProducts = attachCategories(state).filter((p) => p.is_active);

  res.status(200).json({
    settings: state.settings,
    categories: activeCategories,
    products: activeProducts,
  });
}
