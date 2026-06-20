# VISUALLABS — Setup Guide

## 1. Environment Variables

Copy `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=        # From Supabase project settings
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # From Supabase project settings
SUPABASE_SERVICE_ROLE_KEY=       # From Supabase project settings (service_role key)

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=  # From Stripe dashboard
STRIPE_SECRET_KEY=                   # From Stripe dashboard
STRIPE_WEBHOOK_SECRET=               # From Stripe webhook endpoint

GELATO_API_KEY=                  # From Gelato developer settings
GELATO_STORE_ID=                 # Your Gelato store id (ecommerce)
GELATO_TEMPLATE_ID=              # Master template for the create-from-template automation
ADMIN_PASSWORD=                  # Choose a strong password for /admin
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

## 2. Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor and run the contents of `supabase/schema.sql`
3. This creates: `products`, `variants`, `orders` tables + `posters` storage bucket
4. Storage bucket is set to public read access

## 3. Stripe Setup

1. Create products/prices in Stripe or use the dynamic pricing in checkout
2. Set up a webhook endpoint pointing to `https://yourdomain.com/api/webhooks/stripe`
3. Subscribe to event: `checkout.session.completed`
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## 4. Gelato Setup

1. Get your API key from Gelato developer portal
2. Note: Product push uses the Gelato Ecommerce API — you need an active store configured

### 4.1 Auto-create products from a master template

`scripts/gelato-create-product.mjs` turns one design into a complete Gelato
product with **all** template variants (every size, framed + unframed, mockups,
prices) and publishes it to your connected store — no per-size or "Expand" work.

How it works: it reads your master template (`GET /v1/templates/{id}`), then for
each design uploads the print file to Supabase Storage (the public `posters`
bucket already used for fulfilment), and calls
`POST /v1/stores/{storeId}/products:create-from-template`, mapping the design
onto every variant's image placeholder.

Requires in `.env.local`: `GELATO_API_KEY`, `GELATO_STORE_ID`,
`GELATO_TEMPLATE_ID`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

```bash
# Offline check of the request builder (no env, no network):
npm run gelato:self-test

# Preview the exact request body for one design (reads template, does NOT create):
node scripts/gelato-create-product.mjs --design ./designs/sunset.png --title "Sunset" --dry-run

# Create one product (published to the store):
node scripts/gelato-create-product.mjs --design ./designs/sunset.png --title "Sunset" --description "..."

# Batch: one product per file in a folder (optional manifest.json for titles):
node scripts/gelato-create-product.mjs --batch ./designs
```

`--draft` creates it hidden, `--wait` polls until publishing finishes, `--help`
lists all flags. In batch mode, add a `manifest.json` in the folder
(`{ "sunset.png": { "title": "...", "description": "...", "tags": ["..."] } }`)
to override the filename-derived titles.

## 5. Running Locally

```bash
npm install
npm run dev
```

- Shop: http://localhost:3000/de (or /en)
- Admin: http://localhost:3000/admin

## 6. Admin Panel Usage

1. Navigate to `/admin` and enter your `ADMIN_PASSWORD`
2. Click **Neues Produkt** to upload a poster
3. Fill in name (EN + DE), select category, upload PDF and preview image
4. Toggle "Zu Gelato pushen" to push directly to Gelato on creation
5. 20 variants are auto-created for all size/frame combinations

## 7. Deployment (Vercel)

```bash
npx vercel --prod
```

Add all env vars in Vercel dashboard. Set `NEXT_PUBLIC_BASE_URL` to your production URL.

## File Structure

```
src/
  app/
    [locale]/          # Localized shop pages (de/en)
      page.tsx         # Homepage
      shop/[category]/ # Category pages
      product/[id]/    # Product detail pages
      order/success/   # Order confirmation
    admin/             # Password-protected admin panel
    api/
      checkout/        # Stripe checkout session creation
      admin/           # Admin product CRUD
      webhooks/stripe/ # Stripe webhook → Gelato order
  components/
    Navbar.tsx
    Footer.tsx
    CartDrawer.tsx     # Slide-out cart
    CheckoutButton.tsx
    ProductCard.tsx
    ProductVariantSelector.tsx
    admin/             # Admin dashboard + upload form
  lib/
    cart-store.tsx     # React context cart state
    constants.ts       # Gelato SKUs, prices
    supabase/          # Supabase clients
    stripe.ts
    types.ts
    utils.ts
messages/
  de.json             # German translations
  en.json             # English translations
supabase/
  schema.sql          # Run this in Supabase SQL Editor
```
