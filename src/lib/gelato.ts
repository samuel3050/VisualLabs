/**
 * Gelato fulfillment client.
 *
 * VisualLabs is a self-hosted storefront (Supabase products + Stripe checkout).
 * Gelato is used purely as the print-on-demand fulfillment backend via the
 * Catalog Order API v4 — verified against the live API:
 *
 *   POST https://order.gelatoapis.com/v4/orders
 *   { orderType, orderReferenceId, customerReferenceId, currency, items[], shippingAddress }
 *   items[].productUid  = our gelato_sku  (e.g. flat_a4-..., framed_poster_...)
 *   items[].files[]      = [{ type: "default", url: <print-ready PDF/image> }]
 *
 * Confirmed working for both flat and framed product UIDs. No template, no
 * pre-created store product, and no Shopify connection is required.
 */

const ORDER_API = "https://order.gelatoapis.com/v4";
const ECOMMERCE_API = "https://ecommerce.gelatoapis.com/v1";

const GELATO_API_KEY = process.env.GELATO_API_KEY;
const GELATO_STORE_ID = process.env.GELATO_STORE_ID;

export interface GelatoShipping {
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postCode: string;
  state?: string;
  country: string; // ISO-2
  email: string;
  phone?: string;
}

export interface FulfillmentItem {
  itemReferenceId: string;
  /** Catalog product UID (our variant.gelato_sku). */
  productUid: string;
  /** Print-ready file URL (our product.pdf_url). */
  pdfUrl?: string | null;
  /** Ecommerce store variant id — only set for products imported from Gelato. */
  gelatoVariantId?: string | null;
  quantity: number;
}

export interface GelatoOrderResult {
  ok: boolean;
  gelatoOrderId: string | null;
  error: string | null;
  /** Which fulfillment route handled the order. */
  route: "catalog" | "store" | "none";
}

/** Structured, greppable log line for each Gelato step. */
export function gelatoLog(step: string, data: Record<string, unknown>) {
  console.log(`[gelato] ${step} ${JSON.stringify(data)}`);
}

/**
 * Submit an order to Gelato for fulfillment.
 *
 * Routing (per item population):
 *  - Items WITH a pdfUrl  → Catalog Order API v4 (works for all 20 variants).
 *  - Items WITHOUT pdfUrl but WITH a gelatoVariantId → Ecommerce Store Order API
 *    (fallback for products imported from Gelato whose print file we don't hold).
 *  - Items with neither cannot be fulfilled and are reported as an error.
 */
export async function createGelatoOrder(opts: {
  orderId: string;
  items: FulfillmentItem[];
  shipping: GelatoShipping;
  orderType?: "order" | "draft";
}): Promise<GelatoOrderResult> {
  const { orderId, items, shipping } = opts;
  const orderType = opts.orderType ?? "order";

  if (!GELATO_API_KEY) {
    return { ok: false, gelatoOrderId: null, error: "GELATO_API_KEY fehlt", route: "none" };
  }

  const catalogItems = items.filter((i) => i.pdfUrl);
  const storeItems = items.filter((i) => !i.pdfUrl && i.gelatoVariantId);
  const orphanItems = items.filter((i) => !i.pdfUrl && !i.gelatoVariantId);

  if (orphanItems.length > 0) {
    gelatoLog("orphan_items", {
      orderId,
      count: orphanItems.length,
      productUids: orphanItems.map((i) => i.productUid),
    });
  }

  let gelatoOrderId: string | null = null;
  let route: GelatoOrderResult["route"] = "none";
  const errors: string[] = [];

  // --- Catalog Order API v4 (primary, design-file driven) ---
  if (catalogItems.length > 0) {
    try {
      const body = {
        orderType,
        orderReferenceId: `${orderId}`,
        customerReferenceId: shipping.email || orderId,
        currency: "EUR",
        items: catalogItems.map((item) => ({
          itemReferenceId: item.itemReferenceId,
          productUid: item.productUid,
          quantity: item.quantity,
          files: [{ type: "default", url: item.pdfUrl }],
        })),
        shippingAddress: shipping,
      };
      gelatoLog("catalog_order_request", { orderId, items: catalogItems.length });

      const res = await fetch(`${ORDER_API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-KEY": GELATO_API_KEY },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      if (res.ok) {
        const data = JSON.parse(text);
        gelatoOrderId = data.id;
        route = "catalog";
        gelatoLog("catalog_order_ok", { orderId, gelatoOrderId, status: data.fulfillmentStatus });
      } else {
        errors.push(`catalog ${res.status}: ${text.slice(0, 300)}`);
        gelatoLog("catalog_order_error", { orderId, status: res.status, body: text.slice(0, 300) });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown";
      errors.push(`catalog exception: ${msg}`);
      gelatoLog("catalog_order_exception", { orderId, error: msg });
    }
  }

  // --- Ecommerce Store Order API (fallback for imported products w/o PDF) ---
  if (storeItems.length > 0 && GELATO_STORE_ID) {
    try {
      const body = {
        orderReferenceId: `${orderId}-store`,
        customerReferenceId: shipping.email || orderId,
        items: storeItems.map((item) => ({
          itemReferenceId: item.itemReferenceId,
          storeProductVariantId: item.gelatoVariantId,
          quantity: item.quantity,
        })),
        shippingAddress: shipping,
      };
      gelatoLog("store_order_request", { orderId, items: storeItems.length });

      const res = await fetch(`${ECOMMERCE_API}/stores/${GELATO_STORE_ID}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-KEY": GELATO_API_KEY },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      if (res.ok) {
        const data = JSON.parse(text);
        if (!gelatoOrderId) gelatoOrderId = data.id;
        route = route === "catalog" ? "catalog" : "store";
        gelatoLog("store_order_ok", { orderId, gelatoOrderId: data.id });
      } else {
        errors.push(`store ${res.status}: ${text.slice(0, 300)}`);
        gelatoLog("store_order_error", { orderId, status: res.status, body: text.slice(0, 300) });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown";
      errors.push(`store exception: ${msg}`);
      gelatoLog("store_order_exception", { orderId, error: msg });
    }
  }

  const orphanError =
    orphanItems.length > 0
      ? `${orphanItems.length} Artikel ohne Druckdatei/Variante (nicht erfüllbar): ${orphanItems
          .map((i) => i.productUid)
          .join(", ")}`
      : null;

  const allErrors = [...errors, orphanError].filter(Boolean) as string[];

  return {
    ok: gelatoOrderId !== null && errors.length === 0 && orphanItems.length === 0,
    gelatoOrderId,
    error: allErrors.length > 0 ? allErrors.join(" | ") : null,
    route,
  };
}

/** Build a Gelato shipping address from a Stripe shipping_details payload. */
export function buildShippingAddress(
  name: string | undefined,
  address: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    postal_code?: string | null;
    state?: string | null;
    country?: string | null;
  } | undefined,
  email: string,
  phone?: string | null,
): GelatoShipping {
  const parts = (name ?? "").trim().split(/\s+/);
  const firstName = parts[0] || "Kunde";
  const lastName = parts.slice(1).join(" ") || firstName;
  return {
    firstName,
    lastName,
    addressLine1: address?.line1 ?? "",
    addressLine2: address?.line2 ?? "",
    city: address?.city ?? "",
    postCode: address?.postal_code ?? "",
    state: address?.state ?? "",
    country: address?.country ?? "AT",
    email,
    phone: phone ?? "",
  };
}
