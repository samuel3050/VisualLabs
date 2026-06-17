import Link from "next/link";
import { CheckCircle, Package, Truck } from "lucide-react";

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { session_id?: string };
}) {
  const { locale } = params;
  const { session_id } = searchParams;
  const isDE = locale === "de";

  const orderNumber = session_id?.slice(-8).toUpperCase() ?? "—";

  return (
    <div className="min-h-screen bg-bg-soft pt-[112px] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full">
        {/* Success card */}
        <div className="bg-white border border-border rounded-sm shadow-sm p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-green-500" strokeWidth={1.5} />
          </div>

          <p className="text-xs tracking-[0.35em] uppercase text-gold font-semibold mb-3">
            {isDE ? "Bestellung bestätigt" : "Order Confirmed"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink mb-3">
            {isDE ? "Vielen Dank!" : "Thank You!"}
          </h1>
          <p className="text-sm text-muted leading-relaxed mb-8">
            {isDE
              ? "Wir haben deine Bestellung erhalten. Du erhältst in Kürze eine Bestätigungs-E-Mail."
              : "We've received your order and will start production shortly. A confirmation email is on its way."}
          </p>

          {/* Order number */}
          <div className="bg-bg-soft rounded-sm p-5 mb-6 text-left">
            <p className="text-xs text-muted mb-1 tracking-widest uppercase">
              {isDE ? "Bestellnummer" : "Order Number"}
            </p>
            <p className="text-xl font-mono font-bold text-ink">#{orderNumber}</p>
          </div>

          {/* Timeline */}
          <div className="space-y-4 mb-8 text-left">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <CheckCircle size={14} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">{isDE ? "Bestellung eingegangen" : "Order received"}</p>
                <p className="text-xs text-muted">{isDE ? "Sofort" : "Immediately"}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                <Package size={14} className="text-gold" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">{isDE ? "Produktion & Druck" : "Production & Printing"}</p>
                <p className="text-xs text-muted">{isDE ? "1–3 Werktage" : "1–3 business days"}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-border flex items-center justify-center flex-shrink-0">
                <Truck size={14} className="text-muted" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">{isDE ? "Lieferung" : "Delivery"}</p>
                <p className="text-xs text-muted">{isDE ? "3–10 Werktage" : "3–10 business days"}</p>
              </div>
            </div>
          </div>

          <Link
            href={`/${locale}`}
            className="block w-full bg-gold hover:bg-gold-dark text-white text-xs font-bold tracking-[0.2em] uppercase text-center py-4 transition-colors"
          >
            {isDE ? "Zurück zum Shop" : "Back to Shop"}
          </Link>
        </div>
      </div>
    </div>
  );
}
