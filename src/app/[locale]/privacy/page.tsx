import Link from "next/link";

export default function PrivacyPage({ params }: { params: { locale: string } }) {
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
            <span className="text-ink">{isDE ? "Datenschutz" : "Privacy"}</span>
          </nav>
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-semibold mb-2">
            {isDE ? "Rechtliches" : "Legal"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            {isDE ? "Datenschutzerklärung" : "Privacy Policy"}
          </h1>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-ink-soft leading-relaxed">
        <p>
          {isDE
            ? "Diese Datenschutzerklärung informiert Sie über die Verarbeitung personenbezogener Daten im Rahmen der Nutzung unseres Online-Shops."
            : "This privacy policy informs you about the processing of personal data in connection with the use of our online shop."}
        </p>
        <div>
          <h2 className="text-ink font-semibold text-base mb-2">{isDE ? "Verantwortlicher" : "Controller"}</h2>
          <p>VISUALLABS GmbH, Wien, Österreich</p>
          <p>E-Mail: hello@visuallabs.at</p>
        </div>
        <div>
          <h2 className="text-ink font-semibold text-base mb-2">{isDE ? "Datenverarbeitung" : "Data Processing"}</h2>
          <p>
            {isDE
              ? "Wir verarbeiten Ihre Daten ausschließlich zur Bestellabwicklung und nur für den dafür notwendigen Zeitraum. Zahlungsdaten werden über Stripe sicher verarbeitet."
              : "We process your data exclusively for order processing and only for the period necessary. Payment data is processed securely via Stripe."}
          </p>
        </div>
        <p className="text-xs text-muted pt-4 border-t border-border">
          {isDE ? "Stand: Dezember 2024" : "Last updated: December 2024"}
        </p>
      </div>
    </div>
  );
}
