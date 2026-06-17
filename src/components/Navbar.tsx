"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart-store";

const categories = [
  { id: "automotive", key: "automotive" as const },
  { id: "modern-art", key: "modernArt" as const },
  { id: "street", key: "street" as const },
  { id: "design", key: "design" as const },
];

export default function Navbar({ locale }: { locale: string }) {
  const t = useTranslations("nav");
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const otherLocale = locale === "de" ? "en" : "de";
  const switchLocalePath = pathname.replace(`/${locale}`, `/${otherLocale}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Announcement bar */}
      <div className="bg-[#0d0d0d] text-white text-center h-9 flex items-center justify-center px-4">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/50">
          {locale === "de"
            ? "Kostenloser Versand ab €75 · Premium Qualität · Druck auf Bestellung"
            : "Free shipping over €75  ·  Premium Quality  ·  Printed on Demand"}
        </p>
      </div>

      {/* Main header */}
      <header
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-sm border-b border-border shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-[72px]">

            {/* Left: desktop nav */}
            <nav className="hidden md:flex items-center gap-8">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className={`text-[11px] tracking-[0.2em] uppercase font-medium transition-colors gold-underline ${
                    scrolled
                      ? "text-ink-soft hover:text-gold"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {t(cat.key)}
                </Link>
              ))}
            </nav>

            {/* Center: logo — absolute so it's truly centered regardless of left/right widths */}
            <Link
              href={`/${locale}`}
              className="absolute left-1/2 -translate-x-1/2 z-10"
              onClick={() => setMobileOpen(false)}
            >
              <span
                className={`font-bold tracking-[0.3em] text-base transition-colors ${
                  scrolled ? "text-ink" : "text-white"
                }`}
              >
                VISUAL<span className="text-gold">LABS</span>
              </span>
            </Link>

            {/* Right: language + cart + burger */}
            <div className="flex items-center gap-3 ml-auto">
              <Link
                href={switchLocalePath}
                className={`hidden md:flex items-center gap-1.5 text-[10px] uppercase font-medium border rounded-full px-3 py-1.5 transition-colors ${
                  scrolled
                    ? "text-muted hover:text-gold border-border"
                    : "text-white/50 hover:text-white border-white/15"
                }`}
              >
                <Globe size={11} />
                {otherLocale}
              </Link>

              <button
                onClick={openCart}
                className={`relative p-2 transition-colors ${
                  scrolled
                    ? "text-ink-soft hover:text-gold"
                    : "text-white/70 hover:text-white"
                }`}
                aria-label="Open cart"
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gold text-white text-[10px] min-w-[18px] h-[18px] rounded-full flex items-center justify-center font-bold leading-none px-1">
                    {itemCount}
                  </span>
                )}
              </button>

              <button
                className={`md:hidden p-2 transition-colors ${
                  scrolled
                    ? "text-ink-soft hover:text-gold"
                    : "text-white/70 hover:text-white"
                }`}
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? (
                  <X size={20} strokeWidth={1.5} />
                ) : (
                  <Menu size={20} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-border animate-fade-in">
            <div className="px-6 py-6 space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className="flex items-center justify-between py-3.5 text-sm text-ink-soft hover:text-gold transition-colors border-b border-border last:border-0"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="tracking-wide">{t(cat.key)}</span>
                  <span className="text-muted text-xs">→</span>
                </Link>
              ))}
              <div className="pt-4 flex items-center justify-between">
                <Link
                  href={switchLocalePath}
                  className="flex items-center gap-1.5 text-[10px] text-muted hover:text-gold transition-colors uppercase tracking-widest"
                  onClick={() => setMobileOpen(false)}
                >
                  <Globe size={11} />
                  {otherLocale}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
