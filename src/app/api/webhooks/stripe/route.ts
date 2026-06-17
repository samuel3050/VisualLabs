import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import { createGelatoOrder, buildShippingAddress, gelatoLog, type FulfillmentItem } from "@/lib/gelato";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    gelatoLog("webhook_signature_error", { error: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await handleCompletedCheckout(event.data.object as Stripe.Checkout.Session);
  }

  return NextResponse.json({ received: true });
}

interface StripeShipping {
  name?: string;
  phone?: string;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    postal_code?: string | null;
    state?: string | null;
    country?: string | null;
  };
}

interface CartMetaItem {
  variant_id: string;
  quantity: number;
}

async function handleCompletedCheckout(session: Stripe.Checkout.Session) {
  const supabase = createServiceClient();

  const metaItems: CartMetaItem[] = JSON.parse(session.metadata?.items ?? "[]");
  const sessionWithShipping = session as Stripe.Checkout.Session & {
    shipping_details?: StripeShipping;
    customer_details?: { email?: string; phone?: string } | null;
  };
  const shipping = sessionWithShipping.shipping_details;
  const email = session.customer_details?.email ?? "";

  gelatoLog("webhook_checkout_completed", { sessionId: session.id, items: metaItems.length });

  // Enrich each item from the DB: variant (gelato_sku, gelato_variant_id, size, frame)
  // + parent product (pdf_url, name).
  const enriched = await Promise.all(
    metaItems.map(async (m) => {
      const { data: variant } = await supabase
        .from("variants")
        .select("id, gelato_sku, gelato_variant_id, size, frame, products(name, pdf_url)")
        .eq("id", m.variant_id)
        .single();

      const product = variant?.products as { name?: string; pdf_url?: string | null } | null;
      return {
        variant_id: m.variant_id,
        quantity: m.quantity,
        gelato_sku: variant?.gelato_sku ?? "",
        gelato_variant_id: variant?.gelato_variant_id ?? null,
        size: variant?.size ?? null,
        frame: variant?.frame ?? null,
        product_name: product?.name ?? "",
        pdf_url: product?.pdf_url || null,
      };
    })
  );

  // Persist the order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      stripe_session_id: session.id,
      status: "processing",
      total: (session.amount_total ?? 0) / 100,
      items: enriched,
      customer_email: email,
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

  if (orderError || !order) {
    gelatoLog("order_insert_error", { error: orderError?.message ?? "no row" });
    return;
  }

  // Build fulfillment items
  const fulfillmentItems: FulfillmentItem[] = enriched
    .filter((i) => i.gelato_sku)
    .map((i, idx) => ({
      itemReferenceId: `${order.id}-${idx}`,
      productUid: i.gelato_sku,
      pdfUrl: i.pdf_url,
      gelatoVariantId: i.gelato_variant_id,
      quantity: i.quantity,
    }));

  const shippingAddress = buildShippingAddress(
    shipping?.name,
    shipping?.address,
    email,
    shipping?.phone ?? session.customer_details?.phone ?? ""
  );

  const result = await createGelatoOrder({
    orderId: order.id,
    items: fulfillmentItems,
    shipping: shippingAddress,
  });

  // Record fulfillment outcome. Always persist the core fields (these columns
  // always exist); attempt the diagnostic fulfillment_error separately so that
  // a not-yet-run migration can't drop the gelato_order_id.
  const coreUpdate: Record<string, unknown> = {
    status: result.error ? "pending" : "processing",
  };
  if (result.gelatoOrderId) coreUpdate.gelato_order_id = result.gelatoOrderId;
  await supabase.from("orders").update(coreUpdate).eq("id", order.id);

  if (result.error) {
    const { error: diagErr } = await supabase
      .from("orders")
      .update({ fulfillment_error: result.error })
      .eq("id", order.id);
    if (diagErr) {
      gelatoLog("fulfillment_error_column_missing", { orderId: order.id, hint: diagErr.message });
    }
  }

  gelatoLog("webhook_fulfillment_done", {
    orderId: order.id,
    ok: result.ok,
    route: result.route,
    gelatoOrderId: result.gelatoOrderId,
    error: result.error,
  });
}
