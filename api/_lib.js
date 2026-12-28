export function currencyFor(req) {
  const c = req.headers['x-vercel-ip-country'];
  if (!c) return process.env.VERCEL ? 'USD' : 'INR';
  return c === 'IN' ? 'INR' : 'USD';
}
export const keys = () => ({ id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET });
export const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
