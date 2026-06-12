import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import Stripe from "stripe";

const GELATO_API_KEY = process.env.GELATO_API_KEY!;
const GELATO_STORE_ID = process.env.GELATO_STORE_ID!;

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    await handleCompletedCheckout(session);
  }

  return NextResponse.json({ received: true });
}

interface ShippingInfo {
  name?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    postal_code?: string;
    country?: string;
  };
}

interface CartOrderItem {
  product_id: string;
  variant_id: string;
  gelato_sku: string;
  quantity: number;
  gelato_variant_id?: string;
  frame?: string;
  pdf_url?: string;
}

async function handleCompletedCheckout(session: Stripe.Checkout.Session) {
  const supabase = createServiceClient();

  const items: CartOrderItem[] = JSON.parse(session.metadata?.items ?? "[]");
  const shipping = (session as Stripe.Checkout.Session & { shipping_details?: ShippingInfo }).shipping_details;

  // Enrich items with gelato_variant_id from DB
  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      const { data: variant } = await supabase
        .from("variants")
        .select("gelato_variant_id")
        .eq("id", item.variant_id)
        .single();
      return { ...item, gelato_variant_id: variant?.gelato_variant_id ?? null };
    })
  );

  const { data: order } = await supabase
    .from("orders")
    .insert({
      stripe_session_id: session.id,
      status: "processing",
      total: (session.amount_total ?? 0) / 100,
      items: enrichedItems,
      customer_email: session.customer_details?.email,
      shipping_address: shipping?.address
        ? {
            name: shipping.name,
            line1: shipping.address.line1,
            line2: shipping.address.line2,
            city: shipping.address.city,
            postal_code: shipping.address.postal_code,
            country: shipping.address.country,
          }
        : null,
    })
    .select()
    .single();

  if (!order) return;

  await submitToGelato(order.id, enrichedItems, shipping ?? null, session);
}

async function submitToGelato(
  orderId: string,
  items: (CartOrderItem & { gelato_variant_id?: string | null })[],
  shipping: ShippingInfo | null,
  session: Stripe.Checkout.Session
) {
  if (!GELATO_API_KEY) return;
  const supabase = createServiceClient();

  const nameParts = (shipping?.name ?? "").split(" ");
  const shippingAddress = {
    firstName: nameParts[0] ?? "",
    lastName: nameParts.slice(1).join(" ") || (nameParts[0] ?? ""),
    addressLine1: shipping?.address?.line1 ?? "",
    addressLine2: shipping?.address?.line2 ?? "",
    city: shipping?.address?.city ?? "",
    postCode: shipping?.address?.postal_code ?? "",
    country: shipping?.address?.country ?? "AT",
    email: session.customer_details?.email ?? "",
  };

  // Split items into: ecommerce-store items (have gelato_variant_id) vs catalog items (need print file)
  const storeItems = items.filter((i) => i.gelato_variant_id && i.frame === "no-frame");
  const catalogItems = items.filter((i) => !i.gelato_variant_id || i.frame !== "no-frame");

  let gelatoOrderId: string | null = null;

  // --- Gelato Ecommerce Store Order (for synced products, no-frame) ---
  if (storeItems.length > 0 && GELATO_STORE_ID) {
    try {
      const res = await fetch(
        `https://ecommerce.gelatoapis.com/v1/stores/${GELATO_STORE_ID}/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": GELATO_API_KEY,
          },
          body: JSON.stringify({
            orderReferenceId: `${orderId}-store`,
            customerReferenceId: session.customer_details?.email ?? orderId,
            items: storeItems.map((item, idx) => ({
              itemReferenceId: `store-item-${idx}`,
              storeProductVariantId: item.gelato_variant_id,
              quantity: item.quantity,
            })),
            shippingAddress,
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        gelatoOrderId = data.id;
      }
    } catch (err) {
      console.error("Gelato store order error:", err);
    }
  }

  // --- Gelato Catalog Order (for framed or manually uploaded products) ---
  if (catalogItems.length > 0) {
    try {
      const res = await fetch("https://order.gelatoapis.com/v4/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": GELATO_API_KEY,
        },
        body: JSON.stringify({
          orderReferenceId: `${orderId}-catalog`,
          customerReferenceId: session.customer_details?.email ?? orderId,
          currency: "EUR",
          items: catalogItems.map((item, idx) => ({
            itemReferenceId: `catalog-item-${idx}`,
            productUid: item.gelato_sku,
            quantity: item.quantity,
            files: item.pdf_url ? [{ type: "default", url: item.pdf_url }] : [],
          })),
          shippingAddress,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!gelatoOrderId) gelatoOrderId = data.id;
      }
    } catch (err) {
      console.error("Gelato catalog order error:", err);
    }
  }

  if (gelatoOrderId) {
    await supabase
      .from("orders")
      .update({ gelato_order_id: gelatoOrderId })
      .eq("id", orderId);
  }
}
