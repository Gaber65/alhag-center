import { getAdminPassword, readStoreState, signAdminToken } from '../_store.js';

export default async function handler(
  req: { method?: string; body?: { password?: string } },
  res: { status: (c: number) => { json: (b: unknown) => void } }
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'method_not_allowed' });
  }
  const state = await readStoreState();
  const expected = getAdminPassword(state);
  const provided = req.body?.password || '';

  if (provided !== expected) {
    return res.status(401).json({ message: 'invalid_credentials' });
  }

  return res.status(200).json({ token: signAdminToken() });
}
