// Prices come from /api/config. Edit them in api/_prices.js.
const $ = id => document.getElementById(id);
const tag = $('preview-config'), preview = tag ? JSON.parse(tag.textContent) : null;
const show = d => { d.showModal(); window.lenis?.stop(); };
$('pay').addEventListener('close', () => window.lenis?.start());
$('pay').addEventListener('click', e => { if (e.target === $('pay') || e.target.closest('[data-close]')) $('pay').close(); });

/* ---- Prices and payment ---- */
const money = (n, c) => new Intl.NumberFormat(c === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
let cfg = null, buying = null;
function drawPrices() {
  const s = $('sheet'); s.textContent = '';
  cfg.packages.forEach(p => {
    const r = document.createElement('div'); r.className = 'pack';
    r.innerHTML = '<div><h3></h3><p class="when mono"></p></div><p class="what"></p><p class="price"></p><button class="pill" type="button"></button>';
    r.querySelector('h3').textContent = p.name; r.querySelector('.when').textContent = p.time;
    r.querySelector('.what').textContent = p.what; r.querySelector('.price').textContent = money(p.price, cfg.currency);
    const b = r.querySelector('button'); b.textContent = 'Book this'; b.ariaLabel = `Book ${p.name}`;
    b.onclick = () => openPay({ packageId: p.id, title: p.name, amount: p.price, currency: cfg.currency });
    s.append(r);
  });
  $('customCur').value = cfg.currency;
}
async function loadPrices() {
  if (preview) {
    const sw = $('previewSwitch'); sw.className = 'seg mono'; sw.innerHTML = '<span>Preview as</span><button type="button" data-c="INR">India</button><button type="button" data-c="USD">Abroad</button>';
    const set = c => { cfg = { currency: c, custom: preview.custom, packages: preview.packages.map(p => ({ ...p, price: c === 'INR' ? p.inr : p.usd })) }; drawPrices(); sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); };
    sw.onclick = e => { const c = e.target.dataset.c; if (c) set(c); }; return set('INR');
  }
  try { const r = await fetch('/api/config'); if (!r.ok) throw 0; cfg = await r.json(); drawPrices(); }
  catch { $('sheet').innerHTML = '<p style="padding:24px 0">Prices didn\'t load. Reload the page, or <a href="#contact">send a brief</a> for a quote.</p>'; }
}
loadPrices();

function openPay(o) {
  buying = o; $('payForm').hidden = false; $('payDone').hidden = true; $('payErr').textContent = '';
  $('payTitle').textContent = o.title; $('payAmt').textContent = money(o.amount, o.currency);
  $('payGo').textContent = `Pay ${money(o.amount, o.currency)}`; $('payGo').disabled = false;
  show($('pay'));
}
$('customForm').onsubmit = e => {
  e.preventDefault();
  const currency = $('customCur').value, amount = Number($('customAmt').value.replace(/[,\s₹$]/g, '')), lim = cfg?.custom[currency];
  if (!lim) return $('customErr').textContent = 'Payments didn\'t load. Reload the page.';
  if (!(amount >= lim.min && amount <= lim.max)) return $('customErr').textContent = `Enter an amount from ${money(lim.min, currency)} to ${money(lim.max, currency)}.`;
  $('customErr').textContent = ''; openPay({ packageId: 'custom', title: 'Agreed amount', amount, currency });
};
const post = async (url, body) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong. You have not been charged.'); return j;
};
const loadRazorpay = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok;
  s.onerror = () => { s.remove(); no(new Error('The payment window was blocked. Turn off your ad blocker and try again.')); }; document.head.append(s);
});
$('payForm').onsubmit = async e => {
  e.preventDefault();
  const name = $('payName').value.trim(), email = $('payEmail').value.trim(), note = $('payNote').value.trim(), err = $('payErr'), go = $('payGo'), label = go.textContent;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err.textContent = 'Enter your name and a valid email.';
  err.textContent = '';
  if (preview) return err.textContent = 'This is the preview. On the live site, Razorpay\'s payment window opens here.';
  go.disabled = true; go.textContent = 'Opening payment…';
  const reset = m => { go.disabled = false; go.textContent = label; if (m) err.textContent = m; };
  try {
    const [o] = await Promise.all([post('/api/create-order', { ...buying, name, email, note }), loadRazorpay()]);
    const rz = new window.Razorpay({
      key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: 'Anvay Edits', description: o.title,
      prefill: { name, email }, theme: { color: '#8a4fc9' },
      modal: { ondismiss: () => { reset('Payment window closed. You have not been charged.'); if (!$('pay').open) show($('pay')); } },
      handler: async r => {
        show($('pay'));
        try { await post('/api/verify', r); paid(r.razorpay_payment_id, o.title); }
        catch { reset(`We couldn't confirm the payment automatically. Don't pay again. Email me this ID: ${r.razorpay_payment_id}`); go.disabled = true; }
      },
    });
    $('pay').close(); rz.open(); // Razorpay draws its own window, so ours steps aside
  } catch (x) { reset(x.message); }
};
function paid(id, title) {
  $('payForm').hidden = true; $('payDone').hidden = false; $('payId').textContent = id;
  $('payMail').href = `mailto:anvayatre@gmail.com?subject=${encodeURIComponent(`Footage for ${title} (${id})`)}&body=${encodeURIComponent('Footage link: \nWhat I want: \nPayment ID: ' + id)}`;
}

