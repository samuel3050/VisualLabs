import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { notFound } from "next/navigation";
import Link from "next/link";

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.id }));
}

export default async function ShopCategoryPage({
  params,
}: {
  params: { locale: string; category: string };
}) {
  const { locale, category } = params;

  const categoryInfo = CATEGORIES.find((c) => c.id === category);
  if (!categoryInfo) notFound();

  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, variants(*)")
    .eq("category", category)
    .order("created_at", { ascending: false });

  const items = (products as Product[]) ?? [];
  const isDE = locale === "de";
  const label = isDE ? categoryInfo.label_de : categoryInfo.label;

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-bg-soft border-b border-border pt-[112px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href={`/${locale}`} className="hover:text-gold transition-colors">
              {isDE ? "Startseite" : "Home"}
            </Link>
            <span>/</span>
            <span className="text-ink">{label}</span>
          </nav>
        </div>
      </div>

      {/* Header */}
      <div className="bg-bg-soft border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs tracking-[0.35em] uppercase text-gold font-semibold mb-3">
            Collection
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink">{label}</h1>
          <p className="mt-2 text-sm text-muted">
            {items.length} {items.length === 1 ? (isDE ? "Poster" : "poster") : (isDE ? "Poster" : "posters")}
          </p>
        </div>
      </div>

      {/* Filters bar */}
      <div className="border-b border-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <p className="text-xs text-muted">
            {isDE ? "Sortierung: Neueste zuerst" : "Sort: Newest first"}
          </p>
          <div className="flex gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/${locale}/shop/${cat.id}`}
                className={`text-xs tracking-wide transition-colors ${cat.id === category ? "text-gold font-semibold" : "text-muted hover:text-ink"}`}
              >
                {isDE ? cat.label_de : cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="text-center py-32 border border-dashed border-border rounded-sm">
            <p className="text-muted text-sm mb-2">
              {isDE ? "Noch keine Produkte in dieser Kategorie." : "No products in this category yet."}
            </p>
            <Link href={`/${locale}`} className="text-xs text-gold hover:text-gold-dark transition-colors tracking-widest uppercase">
              {isDE ? "← Zurück" : "← Back"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
