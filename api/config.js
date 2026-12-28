import { PACKAGES, CUSTOM } from './_prices.js';
import { currencyFor, keys } from './_lib.js';
export default function handler(req, res) {
  const currency = currencyFor(req);
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({
    currency, custom: CUSTOM, ready: !!(keys().id && keys().secret),
    packages: PACKAGES.map(p => ({ id: p.id, name: p.name, what: p.what, time: p.time, price: currency === 'INR' ? p.inr : p.usd })),
  });
}
