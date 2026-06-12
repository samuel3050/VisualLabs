"use client";

import { useState, useEffect } from "react";
import { RefreshCw, Download, CheckCircle, AlertCircle, SkipForward, Loader2, ExternalLink } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface GelatoProductPreview {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  variantCount: number;
  alreadyImported: boolean;
}

interface SyncResult {
  id: string;
  title: string;
  status: "imported" | "skipped" | "error";
  error?: string;
}

export default function GelatoSyncPanel({ onImportDone }: { onImportDone: () => void }) {
  const [products, setProducts] = useState<GelatoProductPreview[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<SyncResult[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<"all" | "new" | "imported">("new");

  const fetchProducts = async () => {
    setLoading(true);
    setSyncResults(null);
    try {
      const res = await fetch("/api/admin/gelato/sync");
      const data = await res.json();
      setProducts(data.products ?? []);
      // Pre-select all not-yet-imported
      const newOnes = (data.products ?? [])
        .filter((p: GelatoProductPreview) => !p.alreadyImported)
        .map((p: GelatoProductPreview) => p.id);
      setSelected(new Set(newOnes));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleImportSelected = async () => {
    if (selected.size === 0) return;
    setSyncing(true);
    setSyncResults(null);
    try {
      const res = await fetch("/api/admin/gelato/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: Array.from(selected) }),
      });
      const data = await res.json();
      setSyncResults(data.results ?? []);
      if (data.imported > 0) {
        onImportDone();
        await fetchProducts();
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleImportAll = async () => {
    setSyncing(true);
    setSyncResults(null);
    try {
      const res = await fetch("/api/admin/gelato/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importAll: true }),
      });
      const data = await res.json();
      setSyncResults(data.results ?? []);
      if (data.imported > 0) {
        onImportDone();
        await fetchProducts();
      }
    } finally {
      setSyncing(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredProducts = products.filter((p) => {
    if (filter === "new") return !p.alreadyImported;
    if (filter === "imported") return p.alreadyImported;
    return true;
  });

  const newCount = products.filter((p) => !p.alreadyImported).length;
  const importedCount = products.filter((p) => p.alreadyImported).length;

  const categoryColors: Record<string, string> = {
    automotive: "bg-blue-50 text-blue-700 border-blue-200",
    "modern-art": "bg-purple-50 text-purple-700 border-purple-200",
    street: "bg-orange-50 text-orange-700 border-orange-200",
    design: "bg-green-50 text-green-700 border-green-200",
  };

  return (
    <div className="bg-white border border-border rounded-sm shadow-sm">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-ink">Gelato Produkte importieren</h3>
          <p className="text-xs text-muted mt-0.5">
            {products.length} Produkte in deinem Gelato Store gefunden
            {newCount > 0 && ` · ${newCount} neu`}
            {importedCount > 0 && ` · ${importedCount} bereits importiert`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="p-2 text-muted hover:text-gold transition-colors border border-border rounded-sm"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <a
            href="https://dashboard.gelato.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted hover:text-ink border border-border rounded-sm px-3 py-2 transition-colors"
          >
            <ExternalLink size={12} />
            Gelato Dashboard
          </a>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-6 py-3 border-b border-border flex items-center gap-1 bg-bg-soft">
        {(["new", "imported", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "text-xs px-3 py-1.5 rounded-sm transition-colors font-medium",
              filter === f
                ? "bg-white border border-border text-ink shadow-sm"
                : "text-muted hover:text-ink"
            )}
          >
            {f === "new" ? `Neu (${newCount})` : f === "imported" ? `Importiert (${importedCount})` : `Alle (${products.length})`}
          </button>
        ))}

        {selected.size > 0 && (
          <span className="ml-auto text-xs text-gold font-medium">
            {selected.size} ausgewählt
          </span>
        )}
      </div>

      {/* Product list */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted">
          <Loader2 size={20} className="animate-spin mr-2" />
          <span className="text-sm">Lade Gelato Produkte...</span>
        </div>
      ) : (
        <div className="max-h-[500px] overflow-y-auto">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-muted text-sm">
              {filter === "new" ? "Alle Produkte bereits importiert!" : "Keine Produkte gefunden."}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={cn(
                    "flex items-center gap-4 px-6 py-3 cursor-pointer hover:bg-bg-soft transition-colors",
                    selected.has(product.id) && !product.alreadyImported && "bg-gold/3"
                  )}
                  onClick={() => !product.alreadyImported && toggleSelect(product.id)}
                >
                  {/* Checkbox */}
                  <div className={cn(
                    "w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors",
                    product.alreadyImported
                      ? "border-green-400 bg-green-50"
                      : selected.has(product.id)
                      ? "border-gold bg-gold"
                      : "border-border bg-white"
                  )}>
                    {product.alreadyImported ? (
                      <CheckCircle size={10} className="text-green-600" />
                    ) : selected.has(product.id) ? (
                      <div className="w-2 h-2 rounded-sm bg-white" />
                    ) : null}
                  </div>

                  {/* Thumbnail */}
                  <div className="relative w-10 h-14 flex-shrink-0 bg-bg-soft rounded overflow-hidden border border-border">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        className="object-cover"
                        sizes="40px"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full bg-border" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{product.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded-full border capitalize",
                        categoryColors[product.category] ?? "bg-gray-50 text-gray-600 border-gray-200"
                      )}>
                        {product.category}
                      </span>
                      <span className="text-xs text-muted">{product.variantCount} Varianten</span>
                    </div>
                  </div>

                  {/* Status */}
                  {product.alreadyImported && (
                    <span className="text-xs text-green-600 font-medium flex-shrink-0">✓ Importiert</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sync results */}
      {syncResults && (
        <div className="px-6 py-4 border-t border-border bg-bg-soft">
          <div className="flex items-center gap-4 text-sm mb-3">
            <span className="text-green-600 font-medium flex items-center gap-1">
              <CheckCircle size={14} />
              {syncResults.filter((r) => r.status === "imported").length} importiert
            </span>
            <span className="text-muted flex items-center gap-1">
              <SkipForward size={14} />
              {syncResults.filter((r) => r.status === "skipped").length} übersprungen
            </span>
            {syncResults.filter((r) => r.status === "error").length > 0 && (
              <span className="text-red-500 font-medium flex items-center gap-1">
                <AlertCircle size={14} />
                {syncResults.filter((r) => r.status === "error").length} Fehler
              </span>
            )}
          </div>
          {syncResults.filter((r) => r.status === "error").map((r) => (
            <p key={r.id} className="text-xs text-red-500">{r.title}: {r.error}</p>
          ))}
        </div>
      )}

      {/* Action bar */}
      <div className="px-6 py-4 border-t border-border flex items-center gap-3">
        <button
          onClick={handleImportSelected}
          disabled={syncing || selected.size === 0}
          className={cn(
            "flex items-center gap-2 text-xs font-bold tracking-widest uppercase px-6 py-3 transition-colors rounded-sm",
            syncing || selected.size === 0
              ? "bg-border text-muted cursor-not-allowed"
              : "bg-gold hover:bg-gold-dark text-white shadow-sm"
          )}
        >
          {syncing ? (
            <><Loader2 size={13} className="animate-spin" />Importiert...</>
          ) : (
            <><Download size={13} />{selected.size > 0 ? `${selected.size} importieren` : "Auswahl treffen"}</>
          )}
        </button>

        {newCount > 0 && (
          <button
            onClick={handleImportAll}
            disabled={syncing}
            className="text-xs text-muted hover:text-gold transition-colors tracking-widest uppercase font-medium"
          >
            Alle {newCount} neuen importieren →
          </button>
        )}
      </div>
    </div>
  );
}
