export default function handler(_req: unknown, res: { status: (c: number) => { json: (b: unknown) => void } }) {
  return res.status(200).json({ ok: true });
}
