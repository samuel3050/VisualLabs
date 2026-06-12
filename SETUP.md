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
