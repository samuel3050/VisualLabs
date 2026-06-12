import Link from "next/link";
import { useTranslations } from "next-intl";

export default function Footer({ locale }: { locale: string }) {
  const t = useTranslations("footer");
  const isDE = locale === "de";

  return (
    <footer className="bg-surface-2 border-t border-border mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="text-xl font-bold tracking-[0.15em] text-ink">
              VISUAL <span className="text-gold">LABS</span>
            </span>
            <p className="mt-3 text-sm text-muted leading-relaxed max-w-[200px]">
              {t("tagline")}
            </p>
            <div className="mt-4 flex gap-3">
              <div className="w-8 h-5 bg-border rounded-sm" title="Visa" />
              <div className="w-8 h-5 bg-border rounded-sm" title="Mastercard" />
              <div className="w-8 h-5 bg-border rounded-sm" title="PayPal" />
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-ink font-semibold mb-4">
              {t("shop")}
            </h4>
            <ul className="space-y-2.5">
              {[
                { id: "automotive", label: isDE ? "Automotive" : "Automotive" },
                { id: "modern-art", label: isDE ? "Moderne Kunst" : "Modern Art" },
                { id: "street", label: "Street" },
                { id: "design", label: "Design" },
              ].map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${locale}/shop/${cat.id}`}
                    className="text-sm text-muted hover:text-gold transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-ink font-semibold mb-4">
              {t("legal")}
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href={`/${locale}/privacy`} className="text-sm text-muted hover:text-gold transition-colors">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="text-sm text-muted hover:text-gold transition-colors">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/imprint`} className="text-sm text-muted hover:text-gold transition-colors">
                  {t("imprint")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-ink font-semibold mb-4">
              {isDE ? "Kontakt" : "Contact"}
            </h4>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>hello@visuallabs.at</li>
              <li>Wien, Österreich</li>
              <li className="pt-1">
                <a href="mailto:hello@visuallabs.at" className="text-gold hover:text-gold-dark transition-colors text-xs tracking-widest uppercase font-medium">
                  {isDE ? "Schreib uns →" : "Contact us →"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted">{t("copyright")}</p>
          <p className="text-xs text-muted">
            {isDE ? "Hergestellt in Österreich 🇦🇹" : "Made in Austria 🇦🇹"}
          </p>
        </div>
      </div>
    </footer>
  );
}
