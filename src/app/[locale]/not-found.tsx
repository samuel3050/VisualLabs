import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg-soft flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-7xl font-bold text-border-dark mb-6">404</p>
        <p className="text-xs tracking-[0.3em] uppercase text-gold font-semibold mb-3">
          Seite nicht gefunden / Not Found
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-ink mb-4">
          Diese Seite existiert nicht
        </h1>
        <p className="text-sm text-muted mb-8">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/de"
          className="inline-block bg-gold hover:bg-gold-dark text-white text-xs font-bold tracking-[0.2em] uppercase px-8 py-4 transition-colors"
        >
          Zurück zum Shop →
        </Link>
      </div>
    </div>
  );
}
