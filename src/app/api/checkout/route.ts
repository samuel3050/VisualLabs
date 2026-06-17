import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import type { CartItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { items, locale = "de" }: { items: CartItem[]; locale: string } = await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in cart" }, { status: 400 });
    }

    const lineItems = items.map((item) => ({
      price_data: {
        currency: "eur",
        product_data: {
          name: `${item.product.name} — ${item.variant.size}${item.variant.frame !== "no-frame" ? ` (${item.variant.frame} frame)` : ""}`,
          images: item.product.image_url ? [item.product.image_url] : [],
          metadata: {
            product_id: item.product.id,
            variant_id: item.variant.id,
            gelato_sku: item.variant.gelato_sku,
          },
        },
        unit_amount: Math.round(item.variant.price * 100),
      },
      quantity: item.quantity,
    }));

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      currency: "eur",
      locale: locale as "de" | "en",
      shipping_address_collection: {
        allowed_countries: [
          "AT", "DE", "CH", "NL", "BE", "FR", "IT", "ES", "PL", "CZ",
          "SK", "HU", "RO", "HR", "SI", "GB", "US", "CA", "AU",
        ],
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: 590, currency: "eur" },
            display_name: "Standard Shipping",
            delivery_estimate: {
              minimum: { unit: "business_day", value: 5 },
              maximum: { unit: "business_day", value: 10 },
            },
          },
        },
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: 0, currency: "eur" },
            display_name: "Free Shipping (orders over €75)",
            delivery_estimate: {
              minimum: { unit: "business_day", value: 5 },
              maximum: { unit: "business_day", value: 10 },
            },
          },
        },
      ],
      success_url: `${baseUrl}/${locale}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/${locale}`,
      metadata: {
        locale,
        // Keep compact: the webhook re-fetches gelato_sku / pdf_url / etc. from the
        // DB by variant_id. Stripe caps each metadata value at 500 chars.
        items: JSON.stringify(
          items.map((i) => ({
            variant_id: i.variant.id,
            quantity: i.quantity,
          }))
        ),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
