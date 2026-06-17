import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import { GELATO_SKUS, VARIANT_PRICES, PAPER_SIZES, FRAME_COLORS } from "@/lib/constants";
import type { PaperSize, FrameColor } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { gelatoLog } from "@/lib/gelato";

function checkAuth() {
  const cookieStore = cookies();
  return cookieStore.get("admin-auth")?.value === "true";
}

/**
 * POST /api/admin/gelato/push-variants
 *
 * "Attach print file" — for products that were imported from Gelato (and so
 * have no print file on our side) or are otherwise missing a pdf_url.
 *
 * Uploading the design PDF here makes ALL 20 variants (flat + framed)
 * fulfillable via the Catalog Order API v4, since fulfillment only needs
 * gelato_sku + pdf_url. It also guarantees the product has all 20 variant rows.
 *
 * Body: multipart/form-data { productId, pdf }
 */
export async function POST(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const productId = formData.get("productId") as string;
  const pdfFile = formData.get("pdf") as File | null;

  if (!productId || !pdfFile || pdfFile.size === 0) {
    return NextResponse.json({ error: "productId und PDF sind erforderlich" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: product } = await supabase
    .from("products")
    .select("id, name")
    .eq("id", productId)
    .single();

  if (!product) {
    return NextResponse.json({ error: "Produkt nicht gefunden" }, { status: 404 });
  }

  try {
    // Upload PDF
    const safeName = slugify(product.name) || "poster";
    const pdfBuffer = Buffer.from(await pdfFile.arrayBuffer());
    const pdfPath = `products/${Date.now()}-${safeName}.pdf`;
    const { error: pdfError } = await supabase.storage
      .from("posters")
      .upload(pdfPath, pdfBuffer, { contentType: "application/pdf", upsert: false });
    if (pdfError) throw new Error(`PDF-Upload: ${pdfError.message}`);

    const pdfUrl = supabase.storage.from("posters").getPublicUrl(pdfPath).data.publicUrl;
    await supabase.from("products").update({ pdf_url: pdfUrl }).eq("id", productId);
    gelatoLog("attach_pdf", { productId, pdfPath });

    // Ensure all 20 variants exist (imports sometimes have only 4)
    const { data: existing } = await supabase
      .from("variants")
      .select("size, frame")
      .eq("product_id", productId);

    const existingSet = new Set(
      (existing ?? []).map((v: { size: string; frame: string }) => `${v.size}-${v.frame}`)
    );

    const missing = [];
    for (const size of PAPER_SIZES) {
      for (const frame of FRAME_COLORS) {
        if (!existingSet.has(`${size}-${frame}`)) {
          missing.push({
            product_id: productId,
            size,
            frame,
            price: VARIANT_PRICES[size as PaperSize][frame as FrameColor],
            gelato_sku: GELATO_SKUS[size as PaperSize][frame as FrameColor],
          });
        }
      }
    }

    if (missing.length > 0) {
      const { error: insErr } = await supabase.from("variants").insert(missing);
      if (insErr) throw new Error(`Varianten ergänzen: ${insErr.message}`);
    }

    gelatoLog("attach_pdf_ok", { productId, variantsAdded: missing.length });

    return NextResponse.json({
      ok: true,
      pdfUrl,
      variantsAdded: missing.length,
      totalVariants: (existing?.length ?? 0) + missing.length,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unbekannter Fehler";
    gelatoLog("attach_pdf_error", { productId, error: msg });
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
