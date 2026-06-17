import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import { GELATO_SKUS, VARIANT_PRICES, PAPER_SIZES, FRAME_COLORS } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import { gelatoLog } from "@/lib/gelato";
import type { PaperSize, FrameColor } from "@/lib/types";

function checkAuth() {
  const cookieStore = cookies();
  return cookieStore.get("admin-auth")?.value === "true";
}

export async function GET() {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*, variants(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products });
}

/**
 * POST — create a new poster product.
 *
 * Flow (verified architecture):
 *  1. Upload the print-ready PDF to Supabase storage  → product.pdf_url
 *  2. Upload the preview image (what customers see)    → product.image_url
 *  3. Create the product row + all 20 variants with prices + catalog UIDs
 *
 * The product is immediately purchasable in the VisualLabs store. Orders are
 * fulfilled at checkout time via the Gelato Catalog Order API v4 using each
 * variant's gelato_sku + the product's pdf_url. No Gelato store product or
 * template is created here — that path produced empty, unpublishable shells.
 */
export async function POST(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const formData = await req.formData();
  const name = (formData.get("name") as string)?.trim();
  const nameDe = (formData.get("name_de") as string)?.trim();
  const category = formData.get("category") as string;
  const pdfFile = formData.get("pdf") as File | null;
  const previewFile = formData.get("preview") as File | null;

  if (!name || !pdfFile || pdfFile.size === 0) {
    return NextResponse.json(
      { error: "Name und Druckdatei (PDF) sind erforderlich" },
      { status: 400 }
    );
  }

  const safeName = slugify(name) || "poster";
  gelatoLog("product_create_start", { name, category, hasPreview: !!previewFile });

  try {
    // 1. Upload print-ready PDF
    const pdfBuffer = Buffer.from(await pdfFile.arrayBuffer());
    const pdfPath = `products/${Date.now()}-${safeName}.pdf`;
    const { error: pdfError } = await supabase.storage
      .from("posters")
      .upload(pdfPath, pdfBuffer, { contentType: "application/pdf", upsert: false });
    if (pdfError) throw new Error(`PDF-Upload fehlgeschlagen: ${pdfError.message}`);
    const pdfUrl = supabase.storage.from("posters").getPublicUrl(pdfPath).data.publicUrl;
    gelatoLog("pdf_uploaded", { pdfPath });

    // 2. Upload preview image (optional but recommended — this is the storefront image)
    let imageUrl = "";
    if (previewFile && previewFile.size > 0) {
      const imgBuffer = Buffer.from(await previewFile.arrayBuffer());
      const ext = (previewFile.name.split(".").pop() || "jpg").toLowerCase();
      const imgPath = `previews/${Date.now()}-${safeName}.${ext}`;
      const { error: imgError } = await supabase.storage
        .from("posters")
        .upload(imgPath, imgBuffer, { contentType: previewFile.type, upsert: false });
      if (imgError) {
        gelatoLog("preview_upload_warning", { error: imgError.message });
      } else {
        imageUrl = supabase.storage.from("posters").getPublicUrl(imgPath).data.publicUrl;
        gelatoLog("preview_uploaded", { imgPath });
      }
    }

    // 3. Create product row
    const { data: product, error: productError } = await supabase
      .from("products")
      .insert({
        name,
        name_de: nameDe || name,
        category,
        image_url: imageUrl,
        pdf_url: pdfUrl,
      })
      .select()
      .single();
    if (productError) throw new Error(`Produkt anlegen fehlgeschlagen: ${productError.message}`);

    // 4. Create all 20 variants (4 sizes × 5 frames) with verified catalog UIDs + prices
    const variants = [];
    for (const size of PAPER_SIZES) {
      for (const frame of FRAME_COLORS) {
        variants.push({
          product_id: product.id,
          size,
          frame,
          price: VARIANT_PRICES[size as PaperSize][frame as FrameColor],
          gelato_sku: GELATO_SKUS[size as PaperSize][frame as FrameColor],
        });
      }
    }
    const { error: variantError } = await supabase.from("variants").insert(variants);
    if (variantError) throw new Error(`Varianten anlegen fehlgeschlagen: ${variantError.message}`);

    gelatoLog("product_create_ok", {
      productId: product.id,
      variants: variants.length,
      fulfillable: true,
    });

    return NextResponse.json({
      product: { ...product, image_url: imageUrl },
      variantsCreated: variants.length,
      fulfillable: true,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unbekannter Fehler";
    gelatoLog("product_create_error", { name, error: msg });
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * PUT — update an existing product's metadata, and optionally replace its
 * print file and/or preview image.
 */
export async function PUT(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const formData = await req.formData();
  const productId = formData.get("productId") as string;
  const name = (formData.get("name") as string)?.trim();
  const nameDe = (formData.get("name_de") as string)?.trim();
  const category = formData.get("category") as string;
  const pdfFile = formData.get("pdf") as File | null;
  const previewFile = formData.get("preview") as File | null;

  if (!productId) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  const safeName = slugify(name) || "poster";
  const updates: Record<string, string> = { name, name_de: nameDe || name, category };

  try {
    if (pdfFile && pdfFile.size > 0) {
      const pdfBuffer = Buffer.from(await pdfFile.arrayBuffer());
      const pdfPath = `products/${Date.now()}-${safeName}.pdf`;
      const { error: pdfError } = await supabase.storage
        .from("posters")
        .upload(pdfPath, pdfBuffer, { contentType: "application/pdf", upsert: false });
      if (pdfError) throw new Error(`PDF-Upload fehlgeschlagen: ${pdfError.message}`);
      updates.pdf_url = supabase.storage.from("posters").getPublicUrl(pdfPath).data.publicUrl;
    }

    if (previewFile && previewFile.size > 0) {
      const imgBuffer = Buffer.from(await previewFile.arrayBuffer());
      const ext = (previewFile.name.split(".").pop() || "jpg").toLowerCase();
      const imgPath = `previews/${Date.now()}-${safeName}.${ext}`;
      const { error: imgError } = await supabase.storage
        .from("posters")
        .upload(imgPath, imgBuffer, { contentType: previewFile.type, upsert: false });
      if (!imgError) {
        updates.image_url = supabase.storage.from("posters").getPublicUrl(imgPath).data.publicUrl;
      }
    }

    const { error } = await supabase.from("products").update(updates).eq("id", productId);
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unbekannter Fehler";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
