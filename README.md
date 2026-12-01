# Shoprocket storefront starter

A complete shop in Next.js, in your own design: catalogue, category filter, product pages with
options, a cart, and the store's own checkout in a drawer. Products, cart and checkout come from
[Shoprocket](https://shoprocket.io) through [`@shoprocket/core`](https://www.npmjs.com/package/@shoprocket/core).
There is no payment code in this repo, and none to write.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshoprocket%2Fstorefront-starter&project-name=shoprocket-storefront&repository-name=shoprocket-storefront)
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/shoprocket/storefront-starter)

It runs with zero setup against the Shoprocket demo store, in test mode: browse, add to the cart and
check out with Stripe's test card `4242 4242 4242 4242` (any future date, any CVC). No money moves.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Use your own store

Set one environment variable, your store's publishable key (`pk_...`). Find it in the Shoprocket
dashboard under **Settings > General**. It is public by design: it can read your catalogue and run a
shopper's own cart, nothing else.

```bash
cp .env.example .env.local
# then set NEXT_PUBLIC_SHOPROCKET_KEY=pk_...
```

On Vercel, add it under Project > Settings > Environment Variables. On Cloudflare, add it as a
**build** variable (Workers > your worker > Settings > Build > Variables), because Next.js writes
`NEXT_PUBLIC_` values into the build. Redeploy after changing it.

No Shoprocket store yet? [Start one free](https://shoprocket.io): the SDK and the storefront API
work on every plan, Free included.

## How it fits together

| File | What it does |
| --- | --- |
| `lib/config.ts` | The publishable key, with the demo store as the fallback. |
| `lib/shop.ts` | A client for server components: catalogue reads only, never the cart. |
| `components/cart-provider.tsx` | The browser's one client. Keeps the cart token in `localStorage`, feeds the badge and the cart panel, and opens checkout. |
| `app/page.tsx` | The catalogue, with category chips from `categories.listAll()`. |
| `app/products/[slug]/page.tsx` | A product page, rendered on the server. |
| `components/product-form.tsx` | Option pickers that resolve the shopper's choices to a variant, and Add to cart. |
| `lib/money.ts` | Prices. Every amount is an integer in the currency's smallest unit (1250 is $12.50). |

Checkout is one call:

```ts
await shop.cart.openCheckout();
```

It opens the store's own checkout over your page, on the same cart: every payment method the store
offers, its shipping rates, taxes and discount codes. The order lands in the store's dashboard like
any other. When a payment method sends the shopper away (PayPal, a bank page), they come back to your
page with `#!/payment-return` in the address, and the starter reopens the drawer to show the outcome.

## Rules worth keeping when you change it

- **One client per browser.** Every cart call goes through `components/cart-provider.tsx`, so the
  badge, the cart panel and the checkout drawer always agree.
- **Cart calls in the browser only.** A server render serves every shopper; carts are per shopper.
- **Never build a card form or call a payment provider.** `cart.openCheckout()` is the checkout.
- **Never add the Shoprocket widget script tag to the same site.** It would run a second cart.
- **Money is minor units.** Format with `formatMoney()` in `lib/money.ts`, which pins each currency's
  decimals (JPY has none, KWD has three).

## Deploying elsewhere

It is a standard Next.js App Router app, so anything that hosts Next.js runs it. For Cloudflare
Workers, `npm run deploy` builds with [OpenNext](https://opennext.js.org/cloudflare) and deploys
with Wrangler; `npm run preview` runs that build locally.

## Learn more

- [SDK documentation](https://shoprocket.io/docs/sdk)
- [Developer quickstart](https://shoprocket.io/docs/quickstart)
- [Storefront API reference](https://shoprocket.io/docs/api)

MIT licensed.
