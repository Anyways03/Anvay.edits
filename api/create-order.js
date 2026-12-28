import { PACKAGES, CUSTOM } from './_prices.js';
import { currencyFor, keys, text } from './_lib.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { id, secret } = keys();
  if (!id || !secret) return res.status(503).json({ error: 'Online payment is not switched on yet. Send a brief instead and I will share a payment link.' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const name = text(b.name, 80), email = text(b.email, 120), note = text(b.note, 240);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter your name and a valid email.' });

  // The price always comes from the server, never from the browser.
  let currency, amount, title;
  if (b.packageId === 'custom') {
    currency = b.currency === 'USD' ? 'USD' : 'INR';
    amount = Number(b.amount);
    const { min, max } = CUSTOM[currency];
    if (!Number.isFinite(amount) || amount < min || amount > max)
      return res.status(400).json({ error: `Enter an amount between ${min} and ${max} ${currency}.` });
    title = 'Agreed amount';
  } else {
    const p = PACKAGES.find(x => x.id === b.packageId);
    if (!p) return res.status(400).json({ error: 'That package does not exist any more. Reload the page.' });
    currency = currencyFor(req);
    amount = currency === 'INR' ? p.inr : p.usd;
    title = p.name;
  }
  try {
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency, receipt: 'ae_' + Date.now(), notes: { package: title, client: name, email, project: note } }),
    });
    const order = await r.json();
    if (!r.ok) {
      console.error('Razorpay order failed', r.status, order?.error?.description);
      return res.status(502).json({ error: 'The payment could not start. You have not been charged. Try again, or send a brief and I will share a payment link.' });
    }
    res.status(200).json({ keyId: id, orderId: order.id, amount: order.amount, currency: order.currency, title });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'The payment service did not answer. You have not been charged. Try again in a minute.' });
  }
}
