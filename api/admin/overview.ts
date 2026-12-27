import { attachCategories, readStoreState, verifyAdminToken } from '../_store.js';

export default async function handler(
  req: { headers?: { authorization?: string } },
  res: { status: (c: number) => { json: (b: unknown) => void } }
) {
  if (!verifyAdminToken(req.headers?.authorization)) {
    return res.status(401).json({ message: 'unauthorized' });
  }
  const state = await readStoreState();
  return res.status(200).json({
    settings: state.settings,
    categories: state.categories,
    products: attachCategories(state),
  });
}
