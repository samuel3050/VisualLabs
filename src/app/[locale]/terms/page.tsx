import Link from "next/link";

export default function TermsPage({ params }: { params: { locale: string } }) {
  const isDE = params.locale === "de";
  const locale = params.locale;

  return (
    <div className="min-h-screen bg-white pt-[112px]">
      <div className="bg-bg-soft border-b border-border py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-muted mb-4">
            <Link href={`/${locale}`} className="hover:text-gold transition-colors">
              {isDE ? "Startseite" : "Home"}
            </Link>
            <span>/</span>
            <span className="text-ink">{isDE ? "AGB" : "Terms"}</span>
          </nav>
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-semibold mb-2">
            {isDE ? "Rechtliches" : "Legal"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            {isDE ? "Allgemeine Geschäftsbedingungen" : "Terms & Conditions"}
          </h1>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-sm text-ink-soft leading-relaxed">
        {[
          {
            title: isDE ? "§1 Geltungsbereich" : "1. Scope",
            body: isDE
              ? "Diese AGB gelten für alle Bestellungen über unseren Online-Shop."
              : "These terms apply to all orders placed through our online shop.",
          },
          {
            title: isDE ? "§2 Vertragsschluss" : "2. Contract",
            body: isDE
              ? "Der Kaufvertrag kommt durch Ihre Bestellung und unsere Auftragsbestätigung zustande."
              : "The purchase contract is concluded through your order and our order confirmation.",
          },
          {
            title: isDE ? "§3 Preise" : "3. Prices",
            body: isDE
              ? "Alle Preise sind inklusive gesetzlicher Mehrwertsteuer. Versandkosten werden separat ausgewiesen."
              : "All prices include statutory VAT. Shipping costs are shown separately.",
          },
          {
            title: isDE ? "§4 Lieferung" : "4. Delivery",
            body: isDE
              ? "Die Lieferzeit beträgt in der Regel 5–10 Werktage. Alle Produkte werden auf Bestellung produziert."
              : "Delivery takes 5–10 business days. All products are produced on demand.",
          },
        ].map((section) => (
          <div key={section.title}>
            <h2 className="text-ink font-semibold text-base mb-2">{section.title}</h2>
            <p>{section.body}</p>
          </div>
        ))}
        <p className="text-xs text-muted pt-4 border-t border-border">
          {isDE ? "Stand: Dezember 2024" : "Last updated: December 2024"}
        </p>
      </div>
    </div>
  );
}
