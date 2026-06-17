import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { Truck, Award, Frame, Maximize } from "lucide-react";

export default async function HomePage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  const isDE = locale === "de";
  const supabase = createClient();

  const { data: products } = await supabase
    .from("products")
    .select("*, variants(*)")
    .order("created_at", { ascending: false })
    .limit(8);

  const featured = (products as Product[]) ?? [];

  return (
    <div className="min-h-screen">
      <HeroSection isDE={isDE} locale={locale} />
      <FeaturesBar isDE={isDE} />
      <CategoriesSection locale={locale} isDE={isDE} />
      <FeaturedSection products={featured} locale={locale} isDE={isDE} />
      <BrandBanner isDE={isDE} locale={locale} />
    </div>
  );
}

/* ─── HERO ─────────────────────────────────────────────────────────────────── */
function HeroSection({ isDE, locale }: { isDE: boolean; locale: string }) {
  return (
    <section className="min-h-screen bg-bg-warm flex items-center pt-[112px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — text */}
          <div className="order-2 lg:order-1">
            <p className="text-xs tracking-[0.4em] uppercase text-gold font-semibold mb-6">
              {isDE ? "Österreichisches Premium Design" : "Austrian Premium Design"}
            </p>

            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold leading-[0.95] tracking-tight text-ink mb-2">
              PREMIUM
            </h1>
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold leading-[0.95] tracking-tight text-gold mb-2">
              POSTERS
            </h1>
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold leading-[0.95] tracking-tight text-ink mb-8">
              {isDE ? "FÜR DEIN" : "FOR YOUR"}
              <span className="text-gold"> SPACE.</span>
            </h1>

            <p className="text-base text-ink-soft leading-relaxed mb-10 max-w-md">
              {isDE
                ? "Kuratierte Kunstdrucke auf Premium-Papier. Auf Bestellung gefertigt und aus Europa versendet."
                : "Curated art prints on premium paper. Crafted on demand and shipped from Europe."}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${locale}/shop/automotive`}
                className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-white text-xs font-bold tracking-[0.2em] uppercase px-10 py-4 transition-colors shadow-sm hover:shadow-md"
              >
                {isDE ? "JETZT SHOPPEN" : "SHOP NOW"}
              </Link>
              <Link
                href={`/${locale}/shop/modern-art`}
                className="inline-flex items-center justify-center gap-2 border border-ink text-ink hover:border-gold hover:text-gold text-xs font-bold tracking-[0.2em] uppercase px-10 py-4 transition-colors"
              >
                {isDE ? "KOLLEKTIONEN" : "VIEW COLLECTIONS"}
              </Link>
            </div>

            {/* Trust signals */}
            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-border">
              <div className="text-center">
                <p className="text-lg font-bold text-ink">4.9★</p>
                <p className="text-xs text-muted mt-0.5">{isDE ? "Bewertung" : "Rating"}</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <p className="text-lg font-bold text-ink">200g</p>
                <p className="text-xs text-muted mt-0.5">{isDE ? "Premium Papier" : "Premium Paper"}</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <p className="text-lg font-bold text-ink">EU</p>
                <p className="text-xs text-muted mt-0.5">{isDE ? "Produktion" : "Production"}</p>
              </div>
            </div>
          </div>

          {/* Right — hero poster image */}
          <div className="order-1 lg:order-2 flex justify-center items-center min-h-[400px] lg:min-h-[600px]">
            <div className="relative w-full max-w-sm lg:max-w-md h-[480px] lg:h-[600px] rounded-sm overflow-hidden shadow-2xl">
              <Image
                src="/hero.jpg"
                alt="VisualLabs Premium Poster"
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 90vw, 50vw"
              />
              {/* Subtle gold border overlay */}
              <div className="absolute inset-0 ring-1 ring-inset ring-gold/20 rounded-sm pointer-events-none" />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ─── FEATURES BAR ──────────────────────────────────────────────────────────── */
function FeaturesBar({ isDE }: { isDE: boolean }) {
  const features = [
    {
      icon: <Award size={22} strokeWidth={1.5} className="text-gold" />,
      title: isDE ? "Premium Mattedruck" : "Premium Matte Print",
      desc: isDE ? "200g/m² Archiv-Papier" : "200gsm archival paper",
    },
    {
      icon: <Truck size={22} strokeWidth={1.5} className="text-gold" />,
      title: isDE ? "Versand aus Europa" : "Ships from Europe",
      desc: isDE ? "3–10 Werktage" : "3–10 business days",
    },
    {
      icon: <Frame size={22} strokeWidth={1.5} className="text-gold" />,
      title: isDE ? "4 Rahmenfarben" : "4 Frame Colors",
      desc: isDE ? "Weiß, Schwarz, Holz, Dunkelholz" : "White, Black, Wood, Dark Wood",
    },
    {
      icon: <Maximize size={22} strokeWidth={1.5} className="text-gold" />,
      title: isDE ? "Größen A4 bis A1" : "Sizes A4 to A1",
      desc: isDE ? "Ab €17,99" : "From €17.99",
    },
  ];

  return (
    <section className="bg-white border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-4 px-6 py-6">
              <div className="flex-shrink-0">{f.icon}</div>
              <div>
                <p className="text-sm font-semibold text-ink">{f.title}</p>
                <p className="text-xs text-muted mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CATEGORIES ─────────────────────────────────────────────────────────────  */
const CATEGORY_GRADIENTS: Record<string, string> = {
  automotive: "from-slate-700 via-slate-800 to-zinc-900",
  "modern-art": "from-stone-400 via-stone-500 to-stone-700",
  street: "from-zinc-600 via-zinc-700 to-neutral-900",
  design: "from-amber-800 via-amber-900 to-stone-900",
};

function CategoriesSection({ locale, isDE }: { locale: string; isDE: boolean }) {
  return (
    <section className="py-20 bg-bg-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.35em] uppercase text-gold font-semibold mb-3">
            {isDE ? "Entdecken" : "Explore"}
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-ink">
            {isDE ? "Nach Kategorie shoppen" : "Shop by Category"}
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/${locale}/shop/${cat.id}`}
              className="group relative overflow-hidden rounded-sm"
              style={{ aspectRatio: "3/4" }}
            >
              {/* Gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${CATEGORY_GRADIENTS[cat.id]} transition-transform duration-500 group-hover:scale-[1.03]`} />

              {/* Subtle grid pattern overlay */}
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                  backgroundSize: "30px 30px",
                }}
              />

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-5">
                <div className="absolute inset-x-5 top-5 h-px bg-white/20" />
                <p className="text-white/50 text-[10px] tracking-[0.4em] uppercase mb-1">
                  VISUALLABS
                </p>
                <p className="text-white text-lg font-bold tracking-wide">
                  {isDE ? cat.label_de : cat.label}
                </p>
                <p className="text-white/60 text-xs mt-1.5 tracking-widest uppercase group-hover:text-gold transition-colors">
                  {isDE ? "Ansehen →" : "Shop →"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── FEATURED PRODUCTS ──────────────────────────────────────────────────────  */
function FeaturedSection({
  products,
  locale,
  isDE,
}: {
  products: Product[];
  locale: string;
  isDE: boolean;
}) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs tracking-[0.35em] uppercase text-gold font-semibold mb-2">
              {isDE ? "Kollektion" : "Collection"}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-ink">
              {isDE ? "Ausgewählte Poster" : "Featured Posters"}
            </h2>
          </div>
          <Link
            href={`/${locale}/shop/automotive`}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted hover:text-gold transition-colors tracking-widest uppercase font-medium"
          >
            {isDE ? "Alle ansehen" : "View All"} →
          </Link>
        </div>

        {products.length === 0 ? (
          /* Empty state — placeholder grid */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="group">
                <div className="aspect-poster bg-bg-soft rounded-sm border border-border flex items-center justify-center">
                  <div className="text-center p-4">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-border flex items-center justify-center">
                      <span className="text-muted text-xs">VL</span>
                    </div>
                    <p className="text-xs text-muted">
                      {isDE ? "Demnächst" : "Coming soon"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="h-3 w-3/4 bg-border rounded" />
                  <div className="h-2.5 w-1/3 bg-bg-soft rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── BRAND BANNER ───────────────────────────────────────────────────────────  */
function BrandBanner({ isDE, locale }: { isDE: boolean; locale: string }) {
  return (
    <section className="bg-announcement text-white py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs tracking-[0.4em] uppercase text-gold mb-6">
          {isDE ? "Unsere Geschichte" : "Our Story"}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6">
          {isDE
            ? "Österreichisches Design. Europäische Präzision."
            : "Austrian Design. European Precision."}
        </h2>
        <p className="text-sm text-white/60 leading-relaxed max-w-xl mx-auto mb-10">
          {isDE
            ? "Jeder Druck wird auf 200g/m² Premium-Mattepapier mit Archivtinten gedruckt. Produziert auf Bestellung über Gelatos europäisches Netzwerk."
            : "Every print is produced on 200gsm premium matte paper using archival inks. Made on demand through Gelato's European network for minimal environmental impact."}
        </p>
        <Link
          href={`/${locale}/shop/automotive`}
          className="inline-block bg-gold hover:bg-gold-light text-white text-xs font-bold tracking-[0.2em] uppercase px-10 py-4 transition-colors"
        >
          {isDE ? "Kollektion entdecken" : "Explore Collection"}
        </Link>
      </div>
    </section>
  );
}
