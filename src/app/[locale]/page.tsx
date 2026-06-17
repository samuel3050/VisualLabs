import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { Award, Truck, Palette, Star, ArrowRight, ChevronDown } from "lucide-react";
import { AnimateInView } from "@/components/AnimateInView";
import NewsletterForm from "@/components/NewsletterForm";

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
    <div className="min-h-screen bg-white">
      <HeroSection isDE={isDE} locale={locale} />
      <MarqueeStrip isDE={isDE} />
      <CollectionsSection locale={locale} isDE={isDE} />
      <BestSellersSection products={featured} locale={locale} isDE={isDE} />
      <GalleryWallSection isDE={isDE} locale={locale} />
      <WhySection isDE={isDE} />
      <ReviewsSection isDE={isDE} />
      <InspirationSection isDE={isDE} />
      <NewsletterSection isDE={isDE} />
    </div>
  );
}

/* ─── HERO ──────────────────────────────────────────────────────────────────── */
function HeroSection({ isDE, locale }: { isDE: boolean; locale: string }) {
  return (
    <section className="relative grid grid-cols-1 pt-[104px] lg:grid-cols-[48%_52%] lg:pt-[104px]">
      {/* Left — editorial text column */}
      <div className="order-2 flex flex-col justify-center bg-white px-6 pb-16 pt-12 sm:px-10 lg:order-1 lg:h-[calc(100vh-104px)] lg:min-h-[540px] lg:max-h-[720px] lg:px-14 lg:py-0 xl:px-20">
        <p
          className="hero-text mb-7 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold"
          style={{ animationDelay: "0.05s" }}
        >
          {isDE ? "Kuratierte Premium-Kunstdrucke" : "Curated Premium Art Prints"}
        </p>

        <h1
          className="hero-text mb-7 text-[clamp(2.4rem,4.6vw,4.6rem)] font-black uppercase leading-[0.92] tracking-tighter text-ink"
          style={{ animationDelay: "0.15s" }}
        >
          {isDE ? (
            <>
              KUNST FÜR<br />
              <span className="text-gold">MODERNE</span><br />
              RÄUME.
            </>
          ) : (
            <>
              ART FOR<br />
              <span className="text-gold">MODERN</span><br />
              SPACES.
            </>
          )}
        </h1>

        <p
          className="hero-text mb-9 max-w-md text-base leading-relaxed text-ink-soft"
          style={{ animationDelay: "0.25s" }}
        >
          {isDE
            ? "Galeriewürdige Poster auf 200 g/m² Premium-Papier. Auf Bestellung gefertigt und sorgfältig aus Europa versendet."
            : "Gallery-grade posters on 200 gsm premium paper. Made to order and carefully shipped from across Europe."}
        </p>

        <div
          className="hero-text mb-12 flex flex-col gap-3 sm:flex-row"
          style={{ animationDelay: "0.35s" }}
        >
          <Link
            href={`/${locale}/shop/automotive`}
            className="group inline-flex items-center justify-center gap-2.5 bg-ink px-9 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-gold"
          >
            {isDE ? "JETZT ENTDECKEN" : "SHOP COLLECTION"}
            <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href={`/${locale}/shop/modern-art`}
            className="inline-flex items-center justify-center border border-border px-9 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft transition-colors duration-300 hover:border-gold hover:text-gold"
          >
            {isDE ? "ALLE KOLLEKTIONEN" : "VIEW ALL"}
          </Link>
        </div>

        {/* Trust stats */}
        <div
          className="hero-text flex items-center gap-6 border-t border-border pt-8"
          style={{ animationDelay: "0.45s" }}
        >
          {[
            { value: "4.9★", label: isDE ? "Bewertung" : "Avg. Rating" },
            { value: "200g", label: isDE ? "Premiumpapier" : "Premium Paper" },
            { value: "EU", label: isDE ? "Produktion" : "Made in EU" },
          ].map((stat, i) => (
            <div key={stat.value} className="flex items-center gap-6">
              {i > 0 && <div className="h-8 w-px bg-border" />}
              <div>
                <p className="text-lg font-black tracking-tight text-ink">{stat.value}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — gallery banner */}
      <div className="relative order-1 h-[48vh] min-h-[340px] overflow-hidden lg:order-2 lg:h-[calc(100vh-104px)] lg:min-h-[540px] lg:max-h-[720px]">
        <Image
          src="/hero-banner.jpg"
          alt={isDE ? "Galeriewand mit gerahmten Premium-Postern" : "Gallery wall of framed premium posters"}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 1024px) 100vw, 53vw"
        />
        {/* Subtle edge fade toward the text column (desktop) */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-white/20 via-transparent to-transparent lg:block" />

        {/* Floating info badge */}
        <div className="absolute bottom-6 left-6 bg-white/95 px-5 py-3.5 shadow-xl backdrop-blur-sm sm:bottom-10 sm:left-10">
          <p className="mb-0.5 text-[9px] uppercase tracking-[0.3em] text-muted">
            {isDE ? "Galeriewand-Set" : "Gallery Wall Set"}
          </p>
          <p className="text-sm font-semibold text-ink">
            {isDE ? "Premium Poster — ab €17,99" : "Premium Posters — from €17.99"}
          </p>
        </div>

        {/* Scroll indicator — desktop */}
        <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/80 lg:flex">
          <span className="text-[9px] uppercase tracking-[0.3em] drop-shadow">{isDE ? "Scrollen" : "Scroll"}</span>
          <ChevronDown size={13} className="animate-bounce drop-shadow" />
        </div>
      </div>
    </section>
  );
}

/* ─── MARQUEE STRIP ──────────────────────────────────────────────────────────── */
function MarqueeStrip({ isDE }: { isDE: boolean }) {
  const items = isDE
    ? ["PREMIUM QUALITÄT", "MUSEUMSQUALITÄT", "KOSTENLOSER EU-VERSAND", "AUF BESTELLUNG", "200 G/M² PAPIER", "4 RAHMENOPTIONEN", "VERSAND IN 3–10 TAGEN"]
    : ["PREMIUM QUALITY", "MUSEUM-GRADE PRINTING", "FREE EU SHIPPING", "PRINTED ON DEMAND", "200 GSM PAPER", "4 FRAME OPTIONS", "SHIPS IN 3–10 DAYS"];

  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden border-y border-border bg-white py-3.5">
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="mx-6 inline-flex items-center gap-5 text-[10px] font-medium uppercase tracking-[0.35em] text-muted"
          >
            {item}
            <span className="text-gold">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── COLLECTIONS ────────────────────────────────────────────────────────────── */
const CATEGORY_META: Record<string, { img: string; pos: string; subEn: string; subDe: string }> = {
  automotive:   { img: "/cat-automotive.jpg", pos: "center top",    subEn: "Iconic machines", subDe: "Ikonische Maschinen" },
  "modern-art": { img: "/cat-modern-art.jpg", pos: "center center", subEn: "Bold & abstract", subDe: "Mutig & abstrakt"   },
  street:       { img: "/cat-street.jpg",     pos: "center center", subEn: "Urban & raw",     subDe: "Urban & roh"        },
  design:       { img: "/cat-design.jpg",     pos: "center top",    subEn: "Form & function", subDe: "Form & Funktion"    },
};

function CollectionsSection({ locale, isDE }: { locale: string; isDE: boolean }) {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <AnimateInView className="mb-14 flex items-end justify-between">
          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
              {isDE ? "Entdecken" : "Explore"}
            </p>
            <h2 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
              {isDE ? "Unsere Kollektionen" : "Shop by Collection"}
            </h2>
          </div>
          <Link
            href={`/${locale}/shop/automotive`}
            className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:text-gold sm:inline-flex"
          >
            {isDE ? "Alle ansehen" : "View All"} <ArrowRight size={12} />
          </Link>
        </AnimateInView>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => {
            const meta = CATEGORY_META[cat.id] ?? CATEGORY_META.automotive;
            return (
              <AnimateInView key={cat.id} delay={i * 0.08}>
                <Link href={`/${locale}/shop/${cat.id}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-bg-soft shadow-[0_6px_24px_rgba(0,0,0,0.09)] transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_22px_48px_rgba(0,0,0,0.18)]">
                    <Image
                      src={meta.img}
                      alt={isDE ? cat.label_de : cat.label}
                      fill
                      className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-[1.06]"
                      style={{ objectPosition: meta.pos }}
                      sizes="(max-width: 1024px) 50vw, 25vw"
                    />
                    {/* Gradient for legibility (also masks busy lower edges) */}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />

                    {/* Label */}
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.32em] text-white/65">
                        {isDE ? meta.subDe : meta.subEn}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-lg font-black uppercase leading-none tracking-tight text-white sm:text-xl">
                          {isDE ? cat.label_de : cat.label}
                        </p>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 group-hover:border-gold group-hover:bg-gold">
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </AnimateInView>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── BEST SELLERS ───────────────────────────────────────────────────────────── */
function BestSellersSection({
  products, locale, isDE,
}: {
  products: Product[];
  locale: string;
  isDE: boolean;
}) {
  return (
    <section className="bg-bg-soft py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <AnimateInView>
          <div className="mb-14 flex items-end justify-between">
            <div>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
                {isDE ? "Beliebt" : "Trending Now"}
              </p>
              <h2 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
                {isDE ? "Bestseller" : "Best Sellers"}
              </h2>
            </div>
            <Link
              href={`/${locale}/shop/automotive`}
              className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:text-gold sm:inline-flex"
            >
              {isDE ? "Alle ansehen" : "View All"} <ArrowRight size={12} />
            </Link>
          </div>
        </AnimateInView>

        {products.length === 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <AnimateInView key={i} delay={i * 0.09}>
                <div>
                  <div className="aspect-poster flex items-center justify-center rounded-sm border border-border bg-white shadow-sm">
                    <p className="px-4 text-center text-xs text-muted">
                      {isDE ? "Demnächst" : "Coming soon"}
                    </p>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-border" />
                    <div className="h-2.5 w-1/3 rounded bg-border/60" />
                  </div>
                </div>
              </AnimateInView>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, i) => (
              <AnimateInView key={product.id} delay={i * 0.06}>
                <ProductCard product={product} locale={locale} />
              </AnimateInView>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── GALLERY WALL FEATURE ───────────────────────────────────────────────────── */
function GalleryWallSection({ isDE, locale }: { isDE: boolean; locale: string }) {
  return (
    <section className="overflow-hidden bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Image — different gallery-wall cluster (not the hero banner) */}
        <AnimateInView direction="left" className="relative min-h-[70vw] lg:min-h-[640px]">
          <Image
            src="/gallery-wall.jpg"
            alt={isDE ? "Galeriewand-Inspiration mit gerahmten Postern" : "Gallery wall inspiration with framed posters"}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </AnimateInView>

        {/* Text */}
        <AnimateInView
          direction="right"
          className="flex flex-col justify-center bg-bg-soft px-10 py-20 lg:px-16 xl:px-24"
        >
          <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
            {isDE ? "Gestalte deine Wand" : "Build Your Wall"}
          </p>
          <h2 className="mb-6 text-4xl font-black leading-[1.04] tracking-tight text-ink xl:text-5xl">
            {isDE ? "Deine eigene" : "Curate Your Own"}
            <br />
            {isDE ? "Galeriewand." : "Gallery Wall."}
          </h2>
          <p className="mb-8 max-w-md text-base leading-relaxed text-ink-soft">
            {isDE
              ? "Kombiniere Automotive, moderne Kunst und Design zu einer Wand, die deine Persönlichkeit erzählt. Einheitliche Rahmen, abgestimmte Formate, mühelos kombinierbar."
              : "Mix automotive, modern art and design into a wall that tells your story. Consistent frames, matched formats, effortless to combine."}
          </p>

          <ul className="mb-10 space-y-4">
            {[
              {
                icon: <Award size={15} strokeWidth={1.8} className="shrink-0 text-gold" />,
                text: isDE ? "200 g/m² Archiv-Mattpapier, farbecht für Jahrzehnte" : "200 gsm archival matte paper, color-true for decades",
              },
              {
                icon: <Palette size={15} strokeWidth={1.8} className="shrink-0 text-gold" />,
                text: isDE ? "4 Rahmenfarben & 4 Größen (A4–A1) für jede Wand" : "4 frame colors & 4 sizes (A4–A1) for any wall",
              },
              {
                icon: <Truck size={15} strokeWidth={1.8} className="shrink-0 text-gold" />,
                text: isDE ? "Versand aus Europa · Kostenlos ab €75" : "Ships from Europe · Free over €75",
              },
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-ink-soft">
                <span className="mt-0.5">{item.icon}</span>
                {item.text}
              </li>
            ))}
          </ul>

          <Link
            href={`/${locale}/shop/design`}
            className="inline-flex w-fit items-center gap-2 bg-ink px-8 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-gold"
          >
            {isDE ? "WANDSET ZUSAMMENSTELLEN" : "BUILD YOUR SET"}
            <ArrowRight size={12} />
          </Link>
        </AnimateInView>
      </div>
    </section>
  );
}

/* ─── WHY VISUALLABS ─────────────────────────────────────────────────────────── */
function WhySection({ isDE }: { isDE: boolean }) {
  const pillars = [
    {
      icon: <Award size={30} strokeWidth={1.2} className="text-gold" />,
      title: isDE ? "Premium Qualität" : "Premium Quality",
      desc: isDE
        ? "200 g/m² Mattpapier aus nachhaltiger Forstwirtschaft. Jede Linie, jede Farbe — mit höchster Präzision wiedergegeben."
        : "200 gsm matte paper from sustainable forestry. Every line, every colour — reproduced with the highest precision.",
    },
    {
      icon: <Palette size={30} strokeWidth={1.2} className="text-gold" />,
      title: isDE ? "Museumsqualität" : "Museum-Grade Prints",
      desc: isDE
        ? "Archivfeste Pigmenttinten mit einer Farbbrillanz, die Jahrzehnte übersteht — ohne Verblassen oder Vergilben."
        : "Archival pigment inks with a colour brilliance that outlasts decades — no fading, no yellowing.",
    },
    {
      icon: <Truck size={30} strokeWidth={1.2} className="text-gold" />,
      title: isDE ? "Schneller Versand" : "Fast EU Shipping",
      desc: isDE
        ? "Produziert und versandt aus Europa. Kostenloser Versand ab €75 — in 3–10 Werktagen an deine Tür."
        : "Produced and shipped from Europe. Free shipping over €75 — delivered to your door in 3–10 business days.",
    },
  ];

  return (
    <section className="border-t border-border bg-white py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <AnimateInView className="mb-16 text-center">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
            {isDE ? "Warum VISUALLABS" : "Why VISUALLABS"}
          </p>
          <h2 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
            {isDE ? "Das Versprechen" : "The Promise"}
          </h2>
        </AnimateInView>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 lg:gap-20">
          {pillars.map((p, i) => (
            <AnimateInView key={p.title} delay={i * 0.12}>
              <div className="flex flex-col items-center text-center md:items-start md:text-left">
                <div className="mb-7 flex h-16 w-16 items-center justify-center border border-gold/25">
                  {p.icon}
                </div>
                <h3 className="mb-3 text-xl font-black tracking-tight text-ink">{p.title}</h3>
                <p className="text-sm leading-relaxed text-ink-soft">{p.desc}</p>
              </div>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CUSTOMER REVIEWS ───────────────────────────────────────────────────────── */
const EN_REVIEWS = [
  {
    rating: 5,
    text: "Absolutely stunning quality. The print arrived perfectly packaged and the colours are exactly as shown. My living room genuinely looks like a gallery now.",
    name: "Sarah M.",
    location: "Berlin, DE",
  },
  {
    rating: 5,
    text: "Fast shipping and incredible print quality. The black frame option looks incredibly premium. I've already ordered two more posters — can't stop.",
    name: "Thomas K.",
    location: "Vienna, AT",
  },
  {
    rating: 5,
    text: "I was sceptical about ordering art online, but VISUALLABS exceeded every expectation. The paper feels truly luxurious and the image is razor sharp.",
    name: "Emma L.",
    location: "Amsterdam, NL",
  },
];

const DE_REVIEWS = [
  {
    rating: 5,
    text: "Absolut beeindruckende Qualität. Der Druck kam perfekt verpackt an und die Farben sind genau wie abgebildet. Mein Wohnzimmer sieht jetzt aus wie eine Galerie.",
    name: "Sarah M.",
    location: "Berlin, DE",
  },
  {
    rating: 5,
    text: "Schnelle Lieferung und unglaubliche Druckqualität. Der schwarze Rahmen wirkt unglaublich hochwertig. Ich habe bereits zwei weitere Poster bestellt.",
    name: "Thomas K.",
    location: "Wien, AT",
  },
  {
    rating: 5,
    text: "Ich war skeptisch, Kunst online zu bestellen, aber VISUALLABS hat jede Erwartung übertroffen. Das Papier fühlt sich luxuriös an und das Bild ist gestochen scharf.",
    name: "Emma L.",
    location: "Amsterdam, NL",
  },
];

function ReviewsSection({ isDE }: { isDE: boolean }) {
  const reviews = isDE ? DE_REVIEWS : EN_REVIEWS;

  return (
    <section className="bg-bg-soft py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <AnimateInView className="mb-14 text-center">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
            {isDE ? "Kundenstimmen" : "Customer Reviews"}
          </p>
          <h2 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
            {isDE ? "Was Kunden sagen" : "What Customers Say"}
          </h2>
        </AnimateInView>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {reviews.map((r, i) => (
            <AnimateInView key={r.name} delay={i * 0.1}>
              <div className="group flex h-full flex-col border border-border bg-white p-8 shadow-sm transition-shadow duration-300 hover:shadow-md">
                <div className="mb-5 flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, j) => (
                    <Star key={j} size={12} className="fill-gold text-gold" />
                  ))}
                </div>
                <p className="mb-6 flex-1 text-sm italic leading-relaxed text-ink-soft">
                  &ldquo;{r.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/80 text-xs font-bold text-white">
                    {r.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">{r.name}</p>
                    <p className="text-xs text-muted">{r.location}</p>
                  </div>
                </div>
              </div>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── INSPIRATION GALLERY ────────────────────────────────────────────────────── */
const GALLERY_ITEMS = [
  { src: "/cat-automotive.jpg", pos: "center center" },
  { src: "/cat-street.jpg",     pos: "center center" },
  { src: "/cat-modern-art.jpg", pos: "center center" },
  { src: "/hero-room.jpg",      pos: "center center" },
  { src: "/cat-design.jpg",     pos: "center center" },
  { src: "/hero.jpg",           pos: "center center" },
];

function InspirationSection({ isDE }: { isDE: boolean }) {
  return (
    <section className="bg-white py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <AnimateInView className="mb-14 text-center">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
            @visuallabs
          </p>
          <h2 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
            {isDE ? "Lass dich inspirieren" : "Get Inspired"}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
            {isDE
              ? "Entdecke, wie andere ihren Lebensraum mit VISUALLABS-Postern gestalten."
              : "See how others transform their living spaces with VISUALLABS posters."}
          </p>
        </AnimateInView>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {GALLERY_ITEMS.map((item, i) => (
            <AnimateInView key={i} delay={i * 0.07}>
              <div className="group relative aspect-[4/3] cursor-pointer overflow-hidden">
                <Image
                  src={item.src}
                  alt={isDE ? `Inspirationsbild ${i + 1}` : `Inspiration ${i + 1}`}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  style={{ objectPosition: item.pos }}
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-ink opacity-0 transition-opacity duration-300 group-hover:opacity-[0.12]" />
              </div>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── NEWSLETTER ─────────────────────────────────────────────────────────────── */
function NewsletterSection({ isDE }: { isDE: boolean }) {
  return (
    <section className="bg-ink py-28 text-white">
      <div className="mx-auto max-w-xl px-6 text-center">
        <AnimateInView>
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.45em] text-gold">
            {isDE ? "Newsletter" : "Stay Inspired"}
          </p>
          <h2 className="mb-4 text-4xl font-black tracking-tight sm:text-5xl">
            {isDE ? "Werde Teil der" : "Join the"}
            <br />
            Art Community
          </h2>
          <p className="mx-auto mb-10 max-w-sm text-base leading-relaxed text-white/65">
            {isDE
              ? "Exklusive Angebote, neue Kollektionen und Designinspirationen — direkt in dein Postfach."
              : "Exclusive offers, new collection drops, and design inspiration — delivered to your inbox."}
          </p>
        </AnimateInView>

        <AnimateInView delay={0.15}>
          <NewsletterForm isDE={isDE} />
          <p className="mt-5 text-[10px] uppercase tracking-wider text-white/40">
            {isDE ? "Kein Spam. Jederzeit abmeldbar." : "No spam. Unsubscribe anytime."}
          </p>
        </AnimateInView>
      </div>
    </section>
  );
}
