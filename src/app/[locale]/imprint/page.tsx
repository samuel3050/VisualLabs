import Link from "next/link";

export default function ImprintPage({ params }: { params: { locale: string } }) {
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
            <span className="text-ink">{isDE ? "Impressum" : "Imprint"}</span>
          </nav>
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-semibold mb-2">
            {isDE ? "Rechtliches" : "Legal"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            {isDE ? "Impressum" : "Imprint"}
          </h1>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-ink-soft">
        <div className="space-y-1">
          <p className="text-ink font-semibold">VISUALLABS GmbH</p>
          <p>Musterstraße 1</p>
          <p>1010 Wien, Österreich</p>
        </div>
        <div className="space-y-1">
          <p><span className="text-ink font-medium">E-Mail:</span> hello@visuallabs.at</p>
          <p><span className="text-ink font-medium">UID:</span> ATU12345678</p>
          <p><span className="text-ink font-medium">FN:</span> 123456a</p>
          <p><span className="text-ink font-medium">Firmenbuchgericht:</span> Handelsgericht Wien</p>
        </div>
        <p className="text-xs text-muted pt-4 border-t border-border">
          {isDE
            ? "Behörde gem. ECG: Magistrat der Stadt Wien"
            : "Supervisory authority: Vienna City Council"}
        </p>
      </div>
    </div>
  );
}
