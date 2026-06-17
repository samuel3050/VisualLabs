import Link from "next/link";
import Image from "next/image";

export default function Footer({ locale }: { locale: string }) {
  const isDE = locale === "de";

  return (
    <footer className="bg-charcoal text-white">
      {/* Top divider strip */}
      <div className="border-b border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-5 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <Image
              src="/logo-mark-white.png"
              alt="VisualLabs"
              width={150}
              height={34}
              className="h-[30px] w-auto"
            />
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/25">
              {isDE ? "Premium Wandkunst · Wien, Österreich" : "Premium Wall Art · Vienna, Austria"}
            </p>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">

          {/* Brand column */}
          <div className="md:col-span-4">
            <p className="mt-2 max-w-[230px] text-sm leading-relaxed text-white/30">
              {isDE
                ? "Kuratierte Kunstdrucke auf Premium-Papier. Gefertigt auf Bestellung, versandt aus Europa."
                : "Curated art prints on premium paper. Crafted on demand, shipped from Europe."}
            </p>

            {/* Social */}
            <div className="mt-7 flex gap-2">
              {/* Instagram */}
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/30 transition-colors hover:border-gold/50 hover:text-gold"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              {/* YouTube */}
              <a
                href="#"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/30 transition-colors hover:border-gold/50 hover:text-gold"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
                  <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              {/* TikTok (custom SVG) */}
              <a
                href="#"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/30 transition-colors hover:border-gold/50 hover:text-gold"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.13a8.17 8.17 0 004.77 1.52V7.21a4.85 4.85 0 01-1-.52z"/>
                </svg>
              </a>
            </div>

            {/* Payment icons */}
            <div className="mt-7 flex flex-wrap gap-1.5">
              {["VISA", "MC", "AMEX", "PP", "APPLE"].map((p) => (
                <div
                  key={p}
                  className="flex h-6 w-11 items-center justify-center rounded border border-white/8 bg-white/4"
                >
                  <span className="text-[7px] font-bold text-white/25">{p}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <h4 className="mb-5 text-[9px] font-semibold uppercase tracking-[0.38em] text-white/20">
              {isDE ? "Kollektionen" : "Collections"}
            </h4>
            <ul className="space-y-3">
              {[
                { id: "automotive",  label: "Automotive" },
                { id: "modern-art",  label: isDE ? "Moderne Kunst" : "Modern Art" },
                { id: "street",      label: "Street" },
                { id: "design",      label: "Design" },
              ].map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${locale}/shop/${cat.id}`}
                    className="text-sm text-white/40 transition-colors hover:text-white"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div className="md:col-span-2">
            <h4 className="mb-5 text-[9px] font-semibold uppercase tracking-[0.38em] text-white/20">
              {isDE ? "Informationen" : "Information"}
            </h4>
            <ul className="space-y-3">
              {[
                { href: "#", label: isDE ? "Über uns" : "About" },
                { href: "#", label: isDE ? "Qualität" : "Quality" },
                { href: "#", label: isDE ? "Versand" : "Shipping" },
                { href: "#", label: isDE ? "Rückgabe" : "Returns" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/40 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-2">
            <h4 className="mb-5 text-[9px] font-semibold uppercase tracking-[0.38em] text-white/20">
              Legal
            </h4>
            <ul className="space-y-3">
              <li>
                <Link href={`/${locale}/privacy`} className="text-sm text-white/40 transition-colors hover:text-white">
                  {isDE ? "Datenschutz" : "Privacy"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="text-sm text-white/40 transition-colors hover:text-white">
                  {isDE ? "AGB" : "Terms"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/imprint`} className="text-sm text-white/40 transition-colors hover:text-white">
                  {isDE ? "Impressum" : "Imprint"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-2">
            <h4 className="mb-5 text-[9px] font-semibold uppercase tracking-[0.38em] text-white/20">
              {isDE ? "Kontakt" : "Contact"}
            </h4>
            <p className="text-sm text-white/40">hello@visuallabs.at</p>
            <p className="mt-1 text-sm text-white/40">Wien, Österreich</p>
            <a
              href="mailto:hello@visuallabs.at"
              className="mt-5 inline-block text-[9px] font-semibold uppercase tracking-[0.38em] text-gold transition-colors hover:text-gold-light"
            >
              {isDE ? "Schreib uns →" : "Get in touch →"}
            </a>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-2 border-t border-white/5 pt-6 sm:flex-row">
          <p className="text-[11px] text-white/18">
            © {new Date().getFullYear()} VisualLabs.{" "}
            {isDE ? "Alle Rechte vorbehalten." : "All rights reserved."}
          </p>
          <p className="text-[11px] text-white/18">
            {isDE ? "Hergestellt in Österreich 🇦🇹" : "Made in Austria 🇦🇹"}
          </p>
        </div>
      </div>
    </footer>
  );
}
