"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, Globe, Search, User } from "lucide-react";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart-store";
import SearchOverlay from "@/components/SearchOverlay";

const categories = [
  { id: "automotive",  key: "automotive" as const },
  { id: "modern-art",  key: "modernArt"  as const },
  { id: "street",      key: "street"     as const },
  { id: "design",      key: "design"     as const },
];

export default function Navbar({ locale }: { locale: string }) {
  const t = useTranslations("nav");
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  const otherLocale = locale === "de" ? "en" : "de";
  const switchLocalePath = pathname.replace(`/${locale}`, `/${otherLocale}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed left-0 right-0 top-0 z-50">
      {/* Announcement bar */}
      <div className="flex h-9 items-center justify-center bg-charcoal px-4">
        <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">
          {locale === "de"
            ? "Kostenloser Versand ab €75 · Premium Qualität · Druck auf Bestellung"
            : "Free shipping over €75  ·  Premium Quality  ·  Printed on Demand"}
        </p>
      </div>

      {/* Main header */}
      <header
        className={`bg-white transition-all duration-300 ${
          scrolled ? "border-b border-border shadow-[0_1px_12px_rgba(0,0,0,0.06)]" : "border-b border-border/60"
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative flex h-[68px] items-center justify-between">

            {/* Left: desktop category nav */}
            <nav className="hidden items-center gap-8 md:flex">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className="gold-underline text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft transition-colors hover:text-gold"
                >
                  {t(cat.key)}
                </Link>
              ))}
            </nav>

            {/* Center: logo (absolute so it's always precisely centred) */}
            <Link
              href={`/${locale}`}
              className="absolute left-1/2 z-10 -translate-x-1/2"
              onClick={() => setMobileOpen(false)}
            >
              <Image
                src="/logo-mark.png"
                alt="VisualLabs"
                width={132}
                height={30}
                priority
                className="h-[26px] w-auto transition-opacity hover:opacity-70 sm:h-[30px]"
              />
            </Link>

            {/* Right: icon cluster */}
            <div className="ml-auto flex items-center gap-0.5">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="rounded-sm p-2.5 text-ink-soft transition-colors hover:text-gold"
              >
                <Search size={18} strokeWidth={1.6} />
              </button>

              {/* Account */}
              <Link
                href={`/${locale}/account`}
                aria-label="Account"
                className="rounded-sm p-2.5 text-ink-soft transition-colors hover:text-gold"
                onClick={() => setMobileOpen(false)}
              >
                <User size={18} strokeWidth={1.6} />
              </Link>

              {/* Language switcher */}
              <Link
                href={switchLocalePath}
                className="mx-1 hidden items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[10px] font-medium uppercase text-muted transition-colors hover:border-gold hover:text-gold md:flex"
              >
                <Globe size={11} />
                {otherLocale}
              </Link>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative p-2.5 text-ink-soft transition-colors hover:text-gold"
                aria-label="Open cart"
              >
                <ShoppingBag size={18} strokeWidth={1.6} />
                {itemCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold leading-none text-white">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile burger */}
              <button
                className="p-2.5 text-ink-soft transition-colors hover:text-gold md:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="animate-slide-down border-t border-border bg-white md:hidden">
            <div className="space-y-0 px-6 py-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className="flex items-center justify-between border-b border-border py-4 text-sm text-ink-soft transition-colors last:border-0 hover:text-gold"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="font-medium tracking-wide">{t(cat.key)}</span>
                  <span className="text-xs text-muted">→</span>
                </Link>
              ))}
              <Link
                href={`/${locale}/account`}
                className="flex items-center justify-between border-b border-border py-4 text-sm text-ink-soft transition-colors hover:text-gold"
                onClick={() => setMobileOpen(false)}
              >
                <span className="flex items-center gap-2 font-medium tracking-wide">
                  <User size={15} strokeWidth={1.6} />
                  {locale === "de" ? "Konto" : "Account"}
                </span>
                <span className="text-xs text-muted">→</span>
              </Link>
              <div className="flex items-center justify-between pt-4">
                <Link
                  href={switchLocalePath}
                  className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted transition-colors hover:text-gold"
                  onClick={() => setMobileOpen(false)}
                >
                  <Globe size={11} />
                  {otherLocale === "de" ? "Deutsch" : "English"}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Search overlay */}
      <SearchOverlay locale={locale} open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
