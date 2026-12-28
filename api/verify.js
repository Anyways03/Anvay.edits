import { createHmac, timingSafeEqual } from 'node:crypto';
import { keys } from './_lib.js';
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = req.body || {};
  const { secret } = keys();
  if (!secret || typeof o !== 'string' || typeof p !== 'string' || typeof s !== 'string') return res.status(400).json({ ok: false });
  const want = Buffer.from(createHmac('sha256', secret).update(`${o}|${p}`).digest('hex'));
  const got = Buffer.from(s);
  const ok = want.length === got.length && timingSafeEqual(want, got);
  res.status(ok ? 200 : 400).json({ ok });
}
