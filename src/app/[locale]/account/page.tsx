"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { User as UserIcon, Loader2, Package, LogOut, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { User } from "@supabase/supabase-js";

type Mode = "signin" | "signup";

interface AccountOrder {
  id: string;
  status: string;
  total: number;
  created_at: string;
  items: { quantity?: number }[];
}

export default function AccountPage() {
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const isDE = locale === "de";

  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setChecking(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-[107px]">
        <Loader2 className="animate-spin text-gold" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-soft pt-[107px]">
      <div className="mx-auto max-w-3xl px-6 py-16 lg:px-8">
        {user ? (
          <AccountDashboard user={user} isDE={isDE} locale={locale} />
        ) : (
          <AuthForms isDE={isDE} />
        )}
      </div>
    </div>
  );
}

/* ─── AUTH FORMS ─────────────────────────────────────────────────────────────── */
function AuthForms({ isDE }: { isDE: boolean }) {
  const supabase = createClient();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(isDE ? "E-Mail oder Passwort ungültig." : "Invalid email or password.");
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else if (data.user && !data.session) {
        // Email confirmation is enabled on the project.
        setNotice(
          isDE
            ? "Fast geschafft! Bitte bestätige deine E-Mail-Adresse über den Link in deinem Postfach."
            : "Almost there! Please confirm your email via the link we just sent you."
        );
      }
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-gold/30">
          <UserIcon size={22} strokeWidth={1.4} className="text-gold" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-ink">
          {mode === "signin"
            ? isDE ? "Anmelden" : "Sign In"
            : isDE ? "Konto erstellen" : "Create Account"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "signin"
            ? isDE ? "Willkommen zurück bei VISUALLABS." : "Welcome back to VISUALLABS."
            : isDE ? "Werde Teil der VISUALLABS Community." : "Join the VISUALLABS community."}
        </p>
      </div>

      <div className="border border-border bg-white p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-soft">
              {isDE ? "E-Mail" : "Email"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-border bg-bg-soft px-4 py-3 text-sm text-ink transition-colors focus:border-gold"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-soft">
              {isDE ? "Passwort" : "Password"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              className="w-full border border-border bg-bg-soft px-4 py-3 text-sm text-ink transition-colors focus:border-gold"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
          {notice && <p className="text-xs leading-relaxed text-gold">{notice}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-ink py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-gold disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : mode === "signin" ? (
              isDE ? "Anmelden" : "Sign In"
            ) : (
              isDE ? "Konto erstellen" : "Create Account"
            )}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        {mode === "signin"
          ? isDE ? "Noch kein Konto? " : "No account yet? "
          : isDE ? "Bereits registriert? " : "Already have an account? "}
        <button
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError("");
            setNotice("");
          }}
          className="font-semibold text-gold transition-colors hover:text-gold-dark"
        >
          {mode === "signin"
            ? isDE ? "Registrieren" : "Sign up"
            : isDE ? "Anmelden" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

/* ─── DASHBOARD ──────────────────────────────────────────────────────────────── */
function AccountDashboard({
  user,
  isDE,
  locale,
}: {
  user: User;
  isDE: boolean;
  locale: string;
}) {
  const supabase = createClient();
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/account/orders");
      const json = await res.json();
      setOrders(res.ok ? json.orders ?? [] : []);
    } catch {
      setOrders([]);
    }
    setLoadingOrders(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const statusLabel = (s: string) => {
    const map: Record<string, { en: string; de: string }> = {
      pending: { en: "Pending", de: "Ausstehend" },
      processing: { en: "Processing", de: "In Bearbeitung" },
      shipped: { en: "Shipped", de: "Versandt" },
      delivered: { en: "Delivered", de: "Geliefert" },
      cancelled: { en: "Cancelled", de: "Storniert" },
    };
    const m = map[s] ?? { en: s, de: s };
    return isDE ? m.de : m.en;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold">
            {isDE ? "Mein Konto" : "My Account"}
          </p>
          <h1 className="text-3xl font-black tracking-tight text-ink">
            {isDE ? "Willkommen zurück" : "Welcome back"}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <Mail size={13} /> {user.email}
          </p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="inline-flex items-center gap-2 border border-border px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <LogOut size={13} />
          {isDE ? "Abmelden" : "Sign Out"}
        </button>
      </div>

      {/* Orders */}
      <div className="border border-border bg-white">
        <div className="flex items-center gap-2 border-b border-border px-6 py-5">
          <Package size={16} className="text-gold" />
          <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-ink">
            {isDE ? "Bestellungen" : "Order History"}
          </h2>
        </div>

        {loadingOrders ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={22} className="animate-spin text-gold" />
          </div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted">
              {isDE ? "Du hast noch keine Bestellungen." : "You have no orders yet."}
            </p>
            <Link
              href={`/${locale}/shop/automotive`}
              className="mt-5 inline-block bg-ink px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-gold"
            >
              {isDE ? "Jetzt entdecken" : "Start Shopping"}
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((order) => {
              const itemCount = Array.isArray(order.items)
                ? order.items.reduce((n, i) => n + (i.quantity ?? 1), 0)
                : 0;
              return (
                <li key={order.id} className="flex items-center justify-between gap-4 px-6 py-5">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {new Date(order.created_at).toLocaleDateString(isDE ? "de-AT" : "en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                      {" · "}
                      {itemCount} {isDE ? "Artikel" : itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <p className="text-sm font-semibold text-ink">{formatPrice(order.total)}</p>
                    <span className="inline-block bg-bg-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-ink-soft">
                      {statusLabel(order.status)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
