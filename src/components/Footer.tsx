import Link from "next/link";

export default function Footer({ locale }: { locale: string }) {
  const isDE = locale === "de";

  return (
    <footer className="bg-[#0d0d0d] text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">

          {/* Brand */}
          <div className="md:col-span-4">
            <span className="font-bold tracking-[0.3em] text-base">
              VISUAL<span className="text-gold">LABS</span>
            </span>
            <p className="mt-4 text-sm text-white/35 leading-relaxed max-w-[220px]">
              {isDE
                ? "Premium Wandkunst. Kuratierte Designs, in Europa produziert."
                : "Premium wall art. Curated designs, crafted in Europe."}
            </p>

            {/* Social */}
            <div className="mt-6 flex gap-2">
              {["IG", "TT", "IN"].map((s) => (
                <span
                  key={s}
                  className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/25 text-[9px] font-bold tracking-widest"
                >
                  {s}
                </span>
              ))}
            </div>

            {/* Payment */}
            <div className="mt-6 flex gap-2">
              {["VISA", "MC", "PP"].map((p) => (
                <div
                  key={p}
                  className="h-6 w-10 rounded border border-white/8 bg-white/4 flex items-center justify-center"
                >
                  <span className="text-[8px] text-white/25 font-bold">{p}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <h4 className="text-[9px] tracking-[0.35em] uppercase text-white/25 font-semibold mb-5">
              {isDE ? "Kollektionen" : "Collections"}
            </h4>
            <ul className="space-y-3">
              {[
                { id: "automotive", label: "Automotive" },
                { id: "modern-art", label: isDE ? "Moderne Kunst" : "Modern Art" },
                { id: "street", label: "Street" },
                { id: "design", label: "Design" },
              ].map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${locale}/shop/${cat.id}`}
                    className="text-sm text-white/45 hover:text-white transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-2">
            <h4 className="text-[9px] tracking-[0.35em] uppercase text-white/25 font-semibold mb-5">
              Legal
            </h4>
            <ul className="space-y-3">
              <li>
                <Link href={`/${locale}/privacy`} className="text-sm text-white/45 hover:text-white transition-colors">
                  {isDE ? "Datenschutz" : "Privacy"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="text-sm text-white/45 hover:text-white transition-colors">
                  {isDE ? "AGB" : "Terms"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/imprint`} className="text-sm text-white/45 hover:text-white transition-colors">
                  {isDE ? "Impressum" : "Imprint"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h4 className="text-[9px] tracking-[0.35em] uppercase text-white/25 font-semibold mb-5">
              {isDE ? "Kontakt" : "Contact"}
            </h4>
            <p className="text-sm text-white/45">hello@visuallabs.at</p>
            <p className="text-sm text-white/45 mt-1">Wien, Österreich</p>
            <a
              href="mailto:hello@visuallabs.at"
              className="inline-block mt-5 text-[9px] tracking-[0.35em] uppercase text-gold hover:text-gold-light transition-colors font-medium"
            >
              {isDE ? "Schreib uns →" : "Get in touch →"}
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-white/20">
            © {new Date().getFullYear()} VisualLabs.{" "}
            {isDE ? "Alle Rechte vorbehalten." : "All rights reserved."}
          </p>
          <p className="text-[11px] text-white/20">
            {isDE ? "Hergestellt in Österreich 🇦🇹" : "Made in Austria 🇦🇹"}
          </p>
        </div>
      </div>
    </footer>
  );
}
