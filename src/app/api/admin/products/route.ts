import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import { GELATO_SKUS, VARIANT_PRICES, PAPER_SIZES, FRAME_COLORS } from "@/lib/constants";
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

export async function POST(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();

  const formData = await req.formData();
  const name = formData.get("name") as string;
  const nameDe = formData.get("name_de") as string;
  const category = formData.get("category") as string;
  const pdfFile = formData.get("pdf") as File | null;
  const previewFile = formData.get("preview") as File | null;
  const pushToGelato = formData.get("pushToGelato") === "true";

  if (!name || !pdfFile) {
    return NextResponse.json({ error: "Name und PDF sind erforderlich" }, { status: 400 });
  }

  try {
    // Upload PDF to Supabase Storage
    const pdfBuffer = Buffer.from(await pdfFile.arrayBuffer());
    const pdfPath = `products/${Date.now()}-${name.replace(/\s+/g, "-").toLowerCase()}.pdf`;

    const { error: pdfError } = await supabase.storage
      .from("posters")
      .upload(pdfPath, pdfBuffer, { contentType: "application/pdf" });

    if (pdfError) throw new Error(`PDF upload failed: ${pdfError.message}`);

    const { data: pdfUrlData } = supabase.storage.from("posters").getPublicUrl(pdfPath);

    // Upload preview image
    let imageUrl = "";
    if (previewFile) {
      const imgBuffer = Buffer.from(await previewFile.arrayBuffer());
      const imgPath = `previews/${Date.now()}-${name.replace(/\s+/g, "-").toLowerCase()}.jpg`;

      const { error: imgError } = await supabase.storage
        .from("posters")
        .upload(imgPath, imgBuffer, { contentType: previewFile.type });

      if (!imgError) {
        const { data: imgUrlData } = supabase.storage.from("posters").getPublicUrl(imgPath);
        imageUrl = imgUrlData.publicUrl;
      }
    }

    // Create product in DB
    const { data: product, error: productError } = await supabase
      .from("products")
      .insert({
        name,
        name_de: nameDe || name,
        category,
        image_url: imageUrl,
        pdf_url: pdfUrlData.publicUrl,
      })
      .select()
      .single();

    if (productError) throw new Error(productError.message);

    // Create 20 variants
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
    if (variantError) throw new Error(variantError.message);

    // Push to Gelato if requested
    let gelatoProductId: string | null = null;
    if (pushToGelato && process.env.GELATO_API_KEY) {
      try {
        gelatoProductId = await pushProductToGelato(
          product.id,
          name,
          pdfUrlData.publicUrl,
          imageUrl
        );

        if (gelatoProductId) {
          await supabase
            .from("products")
            .update({ gelato_product_id: gelatoProductId })
            .eq("id", product.id);
        }
      } catch (gelatoErr) {
        console.error("Gelato push failed (non-fatal):", gelatoErr);
      }
    }

    return NextResponse.json({
      product: { ...product, gelato_product_id: gelatoProductId },
      variantsCreated: variants.length,
    });
  } catch (err) {
    console.error("Product creation error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unbekannter Fehler" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!checkAuth()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const formData = await req.formData();
  const productId = formData.get("productId") as string;
  const name = formData.get("name") as string;
  const nameDe = formData.get("name_de") as string;
  const category = formData.get("category") as string;
  const previewFile = formData.get("preview") as File | null;

  if (!productId) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  const updates: Record<string, string> = { name, name_de: nameDe || name, category };

  if (previewFile) {
    const imgBuffer = Buffer.from(await previewFile.arrayBuffer());
    const imgPath = `previews/${Date.now()}-${name.replace(/\s+/g, "-").toLowerCase()}.jpg`;

    const { error: imgError } = await supabase.storage
      .from("posters")
      .upload(imgPath, imgBuffer, { contentType: previewFile.type });

    if (!imgError) {
      const { data: imgUrlData } = supabase.storage.from("posters").getPublicUrl(imgPath);
      updates.image_url = imgUrlData.publicUrl;
    }
  }

  const { error } = await supabase.from("products").update(updates).eq("id", productId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

async function pushProductToGelato(
  productId: string,
  name: string,
  pdfUrl: string,
  imageUrl: string
): Promise<string | null> {
  const sizes = [
    { uid: "poster_21x30-cm_8-25x11-75-in", label: "A4" },
    { uid: "poster_30x42-cm_11-75x16-5-in", label: "A3" },
    { uid: "poster_42x60-cm_16-5x23-62-in", label: "A2" },
    { uid: "poster_60x84-cm_23-62x33-07-in", label: "A1" },
  ];

  const gelatoVariants = sizes.map((size) => ({
    productUid: GELATO_SKUS[size.label as PaperSize]["no-frame"],
    title: `${name} — ${size.label}`,
    files: [{ type: "default", url: pdfUrl }],
    imagePlaceholders: imageUrl ? [{ name: "preview", printArea: "default", height: 2000, width: 1500 }] : undefined,
  }));

  const res = await fetch("https://ecommerce.gelatoapis.com/v1/stores/{store_id}/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.GELATO_API_KEY!,
    },
    body: JSON.stringify({
      title: name,
      description: `Premium poster print — ${name}`,
      isVisibleInTheOnlineStore: true,
      tags: ["poster", "visuallabs"],
      variants: gelatoVariants,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.id ?? null;
}
