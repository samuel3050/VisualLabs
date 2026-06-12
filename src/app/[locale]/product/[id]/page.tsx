import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import ProductVariantSelector from "@/components/ProductVariantSelector";
import { Truck, RotateCcw, Shield, ImageIcon } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export default async function ProductPage({
  params,
}: {
  params: { locale: string; id: string };
}) {
  const { locale, id } = params;
  const isDE = locale === "de";
  const supabase = createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*, variants(*)")
    .eq("id", id)
    .single();

  if (!product) notFound();

  const p = product as Product;
  const categoryInfo = CATEGORIES.find((c) => c.id === p.category);
  const categoryLabel = categoryInfo ? (isDE ? categoryInfo.label_de : categoryInfo.label) : p.category;

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-bg-soft border-b border-border pt-[88px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href={`/${locale}`} className="hover:text-gold transition-colors">
              {isDE ? "Startseite" : "Home"}
            </Link>
            <span>/</span>
            <Link href={`/${locale}/shop/${p.category}`} className="hover:text-gold transition-colors">
              {categoryLabel}
            </Link>
            <span>/</span>
            <span className="text-ink">{p.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          {/* Image */}
          <div className="sticky top-28">
            <div className="relative aspect-[3/4] bg-bg-soft rounded-sm overflow-hidden border border-border shadow-sm">
              {p.image_url ? (
                <Image
                  src={p.image_url}
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                  <ImageIcon size={40} className="text-border-dark" />
                  <p className="text-xs text-muted">{p.name}</p>
                </div>
              )}
            </div>

            {/* Thumbnails placeholder */}
            <div className="flex gap-2 mt-3">
              <div className="w-16 h-20 bg-bg-soft rounded border border-border-dark" />
              <div className="w-16 h-20 bg-bg-soft rounded border border-border" />
              <div className="w-16 h-20 bg-bg-soft rounded border border-border" />
            </div>
          </div>

          {/* Info */}
          <div className="lg:pt-2">
            <p className="text-xs tracking-[0.3em] uppercase text-gold font-semibold mb-3">
              {categoryLabel}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-4">
              {p.name}
            </h1>

            <p className="text-sm text-ink-soft leading-relaxed mb-8 pb-8 border-b border-border">
              {isDE
                ? "Premium Kunstdruck auf 200g/m² Mattepapier. Auf Bestellung produziert und innerhalb von 3–5 Werktagen aus Europa versendet. Perfekt für moderne Interieurs."
                : "Premium art print on 200gsm matte paper. Produced on demand and shipped from Europe within 3–5 business days. Perfect for modern interiors."}
            </p>

            {/* Variant Selector */}
            <ProductVariantSelector product={p} locale={locale} />

            {/* Features */}
            <div className="mt-8 pt-8 border-t border-border space-y-4">
              <div className="flex items-start gap-4 text-sm">
                <Truck size={18} className="text-gold flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-ink">
                    {isDE ? "Kostenloser Versand ab €75" : "Free shipping on orders over €75"}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    {isDE ? "Standardversand: 3–10 Werktage" : "Standard: 3–10 business days"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 text-sm">
                <RotateCcw size={18} className="text-gold flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-ink">{isDE ? "30 Tage Rückgabe" : "30-day returns"}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {isDE ? "Problemlose Rücksendung" : "Hassle-free return process"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 text-sm">
                <Shield size={18} className="text-gold flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-ink">{isDE ? "Sichere Zahlung" : "Secure Payment"}</p>
                  <p className="text-xs text-muted mt-0.5">Visa, Mastercard, PayPal, Apple Pay</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
