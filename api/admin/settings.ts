import { readStoreState, verifyAdminToken, writeStoreState } from '../_store.js';

export default async function handler(
  req: { method?: string; headers?: { authorization?: string }; body?: Record<string, unknown> },
  res: { status: (c: number) => { json: (b: unknown) => void } }
) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'method_not_allowed' });
  }
  if (!verifyAdminToken(req.headers?.authorization)) {
    return res.status(401).json({ message: 'unauthorized' });
  }

  const state = await readStoreState();
  const body = req.body || {};
  state.settings = {
    ...state.settings,
    name_ar: String(body.name_ar || state.settings.name_ar),
    name_en: String(body.name_en || state.settings.name_en),
    subtitle_ar: String(body.subtitle_ar || state.settings.subtitle_ar),
    subtitle_en: String(body.subtitle_en || state.settings.subtitle_en),
    slogan_ar: String(body.slogan_ar || state.settings.slogan_ar),
    slogan_en: String(body.slogan_en || state.settings.slogan_en),
    address_ar: String(body.address_ar || state.settings.address_ar),
    address_en: String(body.address_en || state.settings.address_en),
    phone_primary: String(body.phone_primary || state.settings.phone_primary),
    phone_secondary: body.phone_secondary ? String(body.phone_secondary) : null,
    whatsapp: String(body.whatsapp || state.settings.whatsapp),
    facebook_url: String(body.facebook_url || state.settings.facebook_url),
    working_hours_ar: String(body.working_hours_ar || state.settings.working_hours_ar),
    working_hours_en: String(body.working_hours_en || state.settings.working_hours_en),
    services_ar: String(body.services_ar || state.settings.services_ar),
    services_en: String(body.services_en || state.settings.services_en),
  };

  if (typeof body.new_password === 'string' && body.new_password.trim().length >= 6) {
    state.admin_password = body.new_password.trim();
  }

  await writeStoreState(state);
  return res.status(200).json({ settings: state.settings });
}
