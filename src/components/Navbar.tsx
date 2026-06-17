"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, Globe, ChevronDown } from "lucide-react";
import { useState } from "react";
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
  const pathname = usePathname();

  const otherLocale = locale === "de" ? "en" : "de";
  const switchLocalePath = pathname.replace(`/${locale}`, `/${otherLocale}`);

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Announcement bar */}
      <div className="bg-announcement text-white text-center py-2 px-4">
        <p className="text-xs tracking-widest">
          {locale === "de"
            ? "Kostenloser Versand ab €75 · Premium Qualität · Druck auf Bestellung"
            : "Free shipping on orders over €75 · Premium Quality · Printed on Demand"}
        </p>
      </div>

      {/* Main nav */}
      <header className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* Logo */}
            <Link href={`/${locale}`} className="flex-shrink-0 -my-2">
              <Image
                src="/logo.png"
                alt="VisualLabs"
                width={280}
                height={140}
                className="object-contain h-16 w-auto"
                priority
              />
            </Link>

            {/* Desktop center nav */}
            <nav className="hidden md:flex items-center gap-8">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className="flex items-center gap-1 text-sm text-ink-soft hover:text-gold transition-colors gold-underline tracking-wide"
                >
                  {t(cat.key)}
                  <ChevronDown size={12} className="text-muted" />
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-4">
              <Link
                href={switchLocalePath}
                className="hidden md:flex items-center gap-1.5 text-xs text-muted hover:text-gold transition-colors border border-border rounded-full px-3 py-1.5"
              >
                <Globe size={12} />
                <span className="uppercase font-medium">{otherLocale}</span>
              </Link>

              <button
                onClick={openCart}
                className="relative p-2 text-ink-soft hover:text-gold transition-colors"
                aria-label="Open cart"
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gold text-white text-[10px] w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center font-bold leading-none px-1">
                    {itemCount}
                  </span>
                )}
              </button>

              <button
                className="md:hidden p-2 text-ink-soft hover:text-gold transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-border animate-fade-in">
            <div className="px-4 py-6 space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/shop/${cat.id}`}
                  className="flex items-center justify-between py-3 text-sm text-ink-soft hover:text-gold transition-colors border-b border-border last:border-0"
                  onClick={() => setMobileOpen(false)}
                >
                  {t(cat.key)}
                  <ChevronDown size={14} className="text-muted -rotate-90" />
                </Link>
              ))}
              <div className="pt-4">
                <Link
                  href={switchLocalePath}
                  className="flex items-center gap-1.5 text-xs text-muted hover:text-gold transition-colors"
                >
                  <Globe size={12} />
                  <span className="uppercase font-medium">{otherLocale}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
