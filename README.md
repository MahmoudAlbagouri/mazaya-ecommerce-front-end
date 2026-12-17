# Mazaya Al-Shamel (مزايا الشامل) storefront

Nuxt 4 storefront (Arabic + English) and Arabic dashboard. Customers order with
just their mobile number and collect at the branch. The API is
`mazaya-ecommerce-api`.

## Run it

```bash
cp .env.example .env
npm install
npm run dev              # http://localhost:3001, dashboard at /admin
```

`npm run build` then `node .output/server/index.mjs` in production, with
`NUXT_PUBLIC_API_BASE`, `NUXT_PUBLIC_SITE_URL` and `NUXT_API_SSR_SECRET` (the
API's `SSR_SECRET`) set. Set `NUXT_PUBLIC_API_BASE` for the build too: it tells
the image optimizer which host to trust. Build on the same kind of system you
deploy to (the image optimizer has native binaries).

## Where things are

- **Identity**: colors, type and spacing in `app/assets/css/tokens.css` (from the
  brand guide). Pink means "offer" and nothing else; never white on yellow.
  Names and texts of the brand in `app/app.config.ts`.
- **Branch details** (address, hours, phone, WhatsApp, commercial register, VAT
  number) are edited in the dashboard, never in code. Empty ones are not shown.
- **Cart** (`stores/cart.ts`): the browser keeps ids and quantities, the API
  prices them (`POST /cart/quote`). Every tap shows at once and is confirmed
  right after; what the shelf cannot give is lowered and explained.
- **Checkout** is the cart page: one field. `useCheckout` sends the order with
  an idempotency key, so a double click never orders twice.
- **Orders**: `/order/:id` opens with a private token remembered by the browser,
  or taken from after the `#` of a shared link. `/track` finds an order by
  number + mobile.
- **Dashboard**: `useOrdersPulse` checks for new orders every 20 seconds, with a
  sound, a message and a number in the tab title. "Ready" offers a WhatsApp
  message written in the customer's language. The printed slip
  (`OrderSlip.vue`) is not a tax invoice.
- **Texts**: `i18n/locales/{ar,en}.json`. The terms and the privacy policy are
  there too; have them reviewed before going live.
