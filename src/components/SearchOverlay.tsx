"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, upgradeImageUrl } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import type { Product } from "@/lib/types";

interface Props {
  locale: string;
  open: boolean;
  onClose: () => void;
}

export default function SearchOverlay({ locale, open, onClose }: Props) {
  const isDE = locale === "de";
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened; lock body scroll.
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      // slight delay so the autofocus lands after the transition
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
    document.body.style.overflow = "";
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Reset state when closing.
  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setSearched(false);
      setLoading(false);
    }
  }, [open]);

  const runSearch = useCallback(async (term: string) => {
    const q = term.trim();
    if (q.length < 2) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("products")
      .select("*, variants(*)")
      .ilike("name", `%${q}%`)
      .order("created_at", { ascending: false })
      .limit(8);
    setResults((data as Product[]) ?? []);
    setSearched(true);
    setLoading(false);
  }, []);

  // Debounced live search.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => runSearch(query), 280);
    return () => clearTimeout(t);
  }, [query, open, runSearch]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full bg-white shadow-2xl animate-slide-down">
        <div className="mx-auto max-w-3xl px-6 py-6 lg:px-8">
          {/* Search bar */}
          <div className="flex items-center gap-4 border-b-2 border-ink pb-4">
            <Search size={22} strokeWidth={1.6} className="shrink-0 text-ink" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isDE ? "Poster suchen…" : "Search posters…"}
              className="flex-1 bg-transparent text-lg text-ink placeholder:text-muted focus:outline-none"
              style={{ boxShadow: "none" }}
            />
            {loading && <Loader2 size={18} className="shrink-0 animate-spin text-gold" />}
            <button
              onClick={onClose}
              aria-label="Close search"
              className="shrink-0 rounded-full p-1.5 text-muted transition-colors hover:bg-bg-soft hover:text-ink"
            >
              <X size={20} strokeWidth={1.6} />
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[60vh] overflow-y-auto py-6">
            {/* Initial state — category suggestions */}
            {query.trim().length < 2 && (
              <div>
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                  {isDE ? "Beliebte Kollektionen" : "Popular Collections"}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/${locale}/shop/${cat.id}`}
                      onClick={onClose}
                      className="border border-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-ink-soft transition-colors hover:border-gold hover:text-gold"
                    >
                      {isDE ? cat.label_de : cat.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* No results */}
            {searched && !loading && results.length === 0 && query.trim().length >= 2 && (
              <p className="py-8 text-center text-sm text-muted">
                {isDE
                  ? `Keine Ergebnisse für „${query}“.`
                  : `No results for “${query}”.`}
              </p>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div>
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                  {results.length} {isDE ? "Ergebnisse" : "Results"}
                </p>
                <div className="space-y-1">
                  {results.map((product) => {
                    const minPrice =
                      product.variants?.reduce(
                        (min, v) => (v.price < min ? v.price : min),
                        Infinity
                      ) ?? 0;
                    return (
                      <Link
                        key={product.id}
                        href={`/${locale}/product/${product.id}`}
                        onClick={onClose}
                        className="group flex items-center gap-4 rounded-sm p-2 transition-colors hover:bg-bg-soft"
                      >
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-bg-soft">
                          {product.image_url && (
                            <Image
                              src={upgradeImageUrl(product.image_url)}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink group-hover:text-gold">
                            {product.name}
                          </p>
                          <p className="text-xs capitalize text-muted">
                            {product.category?.replace("-", " ")}
                          </p>
                        </div>
                        {minPrice > 0 && (
                          <p className="shrink-0 text-sm font-semibold text-ink">
                            {isDE ? "ab " : "from "}
                            {formatPrice(minPrice)}
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
