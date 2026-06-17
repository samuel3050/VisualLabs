import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import { VARIANT_PRICES, GELATO_SKUS, PAPER_SIZES, FRAME_COLORS } from "@/lib/constants";
import { detectCategory, gelatoUidToVariant } from "@/lib/gelato-category";
import { upgradeImageUrl } from "@/lib/utils";
import type { PaperSize, FrameColor } from "@/lib/types";

const GELATO_API_KEY = process.env.GELATO_API_KEY!;
const GELATO_STORE_ID = process.env.GELATO_STORE_ID!;
const GELATO_BASE = "https://ecommerce.gelatoapis.com/v1";

function checkAuth() {
  const cookieStore = cookies();
  return cookieStore.get("admin-auth")?.value === "true";
}

interface GelatoVariant {
  id: string;
  title: string;
  productUid: string;
  externalId?: string;
}

interface GelatoProduct {
  id: string;
  title: string;
  externalPreviewUrl?: string;
  externalThumbnailUrl?: string;
  previewUrl?: string;
  tags?: string[];
  variants: GelatoVariant[];
}

// Preview all Gelato products (no import)
export async function GET(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 100;
  const offset = (page - 1) * limit;

  const res = await fetch(
    `${GELATO_BASE}/stores/${GELATO_STORE_ID}/products?limit=${limit}&offset=${offset}`,
    { headers: { "X-API-KEY": GELATO_API_KEY }, next: { revalidate: 0 } }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "Gelato API error" }, { status: 502 });
  }

  const data = await res.json();
  const products: GelatoProduct[] = data.products ?? [];

  // Check which ones are already imported
  const supabase = createServiceClient();
  const { data: existingProducts } = await supabase
    .from("products")
    .select("gelato_product_id")
    .not("gelato_product_id", "is", null);

  const importedIds = new Set(
    (existingProducts ?? []).map((p: { gelato_product_id: string }) => p.gelato_product_id)
  );

  const enriched = products.map((p) => ({
    id: p.id,
    title: p.title,
    imageUrl: upgradeImageUrl(
      p.externalPreviewUrl || p.previewUrl || p.externalThumbnailUrl || "",
      600
    ),
    category: detectCategory(p.title),
    variantCount: p.variants?.length ?? 0,
    alreadyImported: importedIds.has(p.id),
  }));

  return NextResponse.json({
    products: enriched,
    total: data.total ?? products.length,
  });
}

// Import selected products (or all)
export async function POST(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productIds, importAll } = await req.json() as {
    productIds?: string[];
    importAll?: boolean;
  };

  const supabase = createServiceClient();
  const results: { id: string; title: string; status: "imported" | "skipped" | "error"; error?: string }[] = [];

  // Fetch products to import
  let toImport: GelatoProduct[] = [];

  if (importAll) {
    const res = await fetch(
      `${GELATO_BASE}/stores/${GELATO_STORE_ID}/products?limit=100`,
      { headers: { "X-API-KEY": GELATO_API_KEY } }
    );
    const data = await res.json();
    toImport = data.products ?? [];
  } else if (productIds?.length) {
    // Fetch each product individually for full variant data
    toImport = await Promise.all(
      productIds.map(async (id) => {
        const res = await fetch(
          `${GELATO_BASE}/stores/${GELATO_STORE_ID}/products/${id}`,
          { headers: { "X-API-KEY": GELATO_API_KEY } }
        );
        return res.ok ? res.json() : null;
      })
    ).then((arr) => arr.filter(Boolean));
  }

  for (const gelatoProduct of toImport) {
    try {
      // Check if already imported
      const { data: existing } = await supabase
        .from("products")
        .select("id")
        .eq("gelato_product_id", gelatoProduct.id)
        .single();

      if (existing) {
        results.push({ id: gelatoProduct.id, title: gelatoProduct.title, status: "skipped" });
        continue;
      }

      const category = detectCategory(gelatoProduct.title);
      // Prefer the full-resolution preview over the small thumbnail, then upgrade
      const imageUrl = upgradeImageUrl(
        gelatoProduct.externalPreviewUrl ||
          gelatoProduct.previewUrl ||
          gelatoProduct.externalThumbnailUrl ||
          "",
        1600
      );

      // Clean title (remove suffix patterns like " - Matte Poster")
      const cleanTitle = gelatoProduct.title
        .replace(/ - Matte Poster$/, "")
        .replace(/ - Classic Matte Paper Poster$/, "")
        .replace(/ - Matte Paper Poster$/, "")
        .trim();

      // Insert product
      const { data: product, error: productError } = await supabase
        .from("products")
        .insert({
          name: cleanTitle,
          name_de: cleanTitle,
          category,
          image_url: imageUrl,
          gelato_product_id: gelatoProduct.id,
        })
        .select()
        .single();

      if (productError || !product) throw new Error(productError?.message ?? "Insert failed");

      // Map ALL Gelato variants (up to 20) by exact productUid lookup
      const gelatoVariantMap: Partial<Record<string, string>> = {}; // "SIZE-FRAME" → gelato_variant_id
      for (const v of gelatoProduct.variants ?? []) {
        const match = gelatoUidToVariant(v.productUid);
        if (match) {
          gelatoVariantMap[`${match.size}-${match.frame}`] = v.id;
        }
      }

      // Create all 20 local variants with gelato_variant_id where available
      const variants = [];
      for (const size of PAPER_SIZES) {
        for (const frame of FRAME_COLORS) {
          variants.push({
            product_id: product.id,
            size,
            frame,
            price: VARIANT_PRICES[size as PaperSize][frame as FrameColor],
            gelato_sku: GELATO_SKUS[size as PaperSize][frame as FrameColor],
            gelato_variant_id: gelatoVariantMap[`${size}-${frame}`] ?? null,
          });
        }
      }

      const { error: variantError } = await supabase.from("variants").insert(variants);
      if (variantError) throw new Error(variantError.message);

      results.push({ id: gelatoProduct.id, title: cleanTitle, status: "imported" });
    } catch (err) {
      results.push({
        id: gelatoProduct.id,
        title: gelatoProduct.title,
        status: "error",
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  const imported = results.filter((r) => r.status === "imported").length;
  const skipped = results.filter((r) => r.status === "skipped").length;
  const errors = results.filter((r) => r.status === "error").length;

  return NextResponse.json({ results, imported, skipped, errors });
}

/**
 * PATCH /api/admin/gelato/sync
 *
 * Re-sync gelato_variant_id for all already-imported products.
 * Call this once to backfill framed variant IDs for existing products.
 */
export async function PATCH() {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();

  // Load all imported products
  const { data: importedProducts } = await supabase
    .from("products")
    .select("id, gelato_product_id, image_url")
    .not("gelato_product_id", "is", null);

  if (!importedProducts?.length) {
    return NextResponse.json({ updated: 0, message: "Keine importierten Produkte gefunden." });
  }

  let totalUpdated = 0;

  for (const product of importedProducts) {
    try {
      const res = await fetch(
        `${GELATO_BASE}/stores/${GELATO_STORE_ID}/products/${product.gelato_product_id}`,
        { headers: { "X-API-KEY": GELATO_API_KEY } }
      );
      if (!res.ok) continue;

      const gProduct: GelatoProduct = await res.json();

      // Update variant IDs
      for (const v of gProduct.variants ?? []) {
        const match = gelatoUidToVariant(v.productUid);
        if (!match) continue;

        const { error: updateError } = await supabase
          .from("variants")
          .update({ gelato_variant_id: v.id })
          .eq("product_id", product.id)
          .eq("size", match.size)
          .eq("frame", match.frame);

        if (!updateError) totalUpdated++;
      }

      // Update product mockup image if Gelato has a better one
      const freshImageUrl = upgradeImageUrl(
        gProduct.externalPreviewUrl ||
          gProduct.previewUrl ||
          gProduct.externalThumbnailUrl ||
          "",
        1600
      );

      if (freshImageUrl && product.image_url !== freshImageUrl) {
        await supabase
          .from("products")
          .update({ image_url: freshImageUrl })
          .eq("id", product.id);
      }
    } catch {
      // Non-fatal — skip this product
    }
  }

  return NextResponse.json({ updated: totalUpdated, products: importedProducts.length });
}
