# Anvay Edits

No build step. Vercel serves the files as they are and runs `api/` as serverless functions.

## Switch on payments
1. In the Razorpay dashboard, finish account activation, then open API Keys and generate a Test key.
2. In Vercel: Project, Settings, Environment Variables. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, then redeploy.
3. Make a test payment. Then replace both with your Live keys and redeploy.
4. To charge in dollars, ask Razorpay to enable international payments on your account.

Never put the key secret in any file in this repo.

## Change things
- Prices and what each package includes: `api/_prices.js`
- Videos, clients and text: `index.html`
- Colours: `:root` at the top of `index.html`
- Terms and refunds: `policies.html`
