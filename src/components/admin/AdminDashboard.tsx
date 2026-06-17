"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, LogOut, Pencil, Trash2, ExternalLink, RefreshCw, Package, Upload, Loader2 } from "lucide-react";
import AdminUploadForm from "./AdminUploadForm";
import GelatoSyncPanel from "./GelatoSyncPanel";
import type { Product } from "@/lib/types";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Tab = "products" | "gelato-sync" | "upload";

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("products");
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pushingId, setPushingId] = useState<string | null>(null);
  const [pushError, setPushError] = useState<string | null>(null);
  const [resyncing, setResyncing] = useState(false);
  const [resyncResult, setResyncResult] = useState<string | null>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const pendingPushProductId = useRef<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      setProducts(data.products ?? []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.href = "/admin/login";
  };

  const handleResyncAll = async () => {
    setResyncing(true);
    setResyncResult(null);
    try {
      const res = await fetch("/api/admin/gelato/sync", { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Fehler");
      setResyncResult(`${data.updated} Varianten-IDs aktualisiert (${data.products} Produkte).`);
      await fetchProducts();
    } catch (err) {
      setResyncResult(`Fehler: ${err instanceof Error ? err.message : "Unbekannt"}`);
    } finally {
      setResyncing(false);
    }
  };

  const handlePushVariants = (productId: string) => {
    pendingPushProductId.current = productId;
    setPushError(null);
    pdfInputRef.current?.click();
  };

  const handlePdfSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const productId = pendingPushProductId.current;
    if (!file || !productId) return;

    setPushingId(productId);
    setPushError(null);
    const fd = new FormData();
    fd.append("productId", productId);
    fd.append("pdf", file);

    try {
      const res = await fetch("/api/admin/gelato/push-variants", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Fehler beim Pushen");
      await fetchProducts();
    } catch (err) {
      setPushError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setPushingId(null);
      pendingPushProductId.current = null;
      if (pdfInputRef.current) pdfInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Produkt wirklich löschen?")) return;
    setDeletingId(id);
    try {
      await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      await fetchProducts();
    } finally {
      setDeletingId(null);
    }
  };

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "products", label: "Produkte", count: products.length },
    { id: "gelato-sync", label: "Gelato Sync" },
    { id: "upload", label: editProduct ? "Bearbeiten" : "Neues Produkt" },
  ];

  return (
    <div className="min-h-screen bg-bg-soft">
      {/* Header */}
      <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <span className="text-xl font-bold tracking-[0.15em] text-ink">
            VISUAL <span className="text-gold">LABS</span>
          </span>
          <span className="text-xs tracking-widest uppercase text-muted bg-bg-soft px-2.5 py-1 rounded-full border border-border">
            Admin
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/de"
            target="_blank"
            className="flex items-center gap-1.5 text-xs text-muted hover:text-ink border border-border rounded-sm px-3 py-2 transition-colors"
          >
            <ExternalLink size={12} />
            Shop ansehen
          </a>
          <button
            onClick={handleLogout}
            className="p-2 text-muted hover:text-ink transition-colors rounded-sm hover:bg-bg-soft border border-border"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <div className="bg-white border-b border-border px-6">
        <div className="flex gap-1 max-w-7xl mx-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== "upload") setEditProduct(null);
              }}
              className={cn(
                "flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors -mb-px",
                activeTab === tab.id
                  ? "border-gold text-gold"
                  : "border-transparent text-muted hover:text-ink"
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full",
                  activeTab === tab.id ? "bg-gold/10 text-gold" : "bg-bg-soft text-muted"
                )}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* ─── PRODUCTS TAB ──────────────────────────────────── */}
        {activeTab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-ink">Produktliste</h2>
                <p className="text-xs text-muted mt-0.5">{products.length} Produkte im Shop</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchProducts}
                  className="flex items-center gap-2 text-xs text-muted hover:text-gold transition-colors py-2 px-3 border border-border rounded-sm bg-white"
                >
                  <RefreshCw size={12} />
                  Aktualisieren
                </button>
                <button
                  onClick={handleResyncAll}
                  disabled={resyncing}
                  className="flex items-center gap-2 text-xs text-muted hover:text-gold transition-colors py-2 px-3 border border-border rounded-sm bg-white disabled:opacity-50"
                  title="Gelato Varianten-IDs für alle importierten Produkte neu synchronisieren"
                >
                  {resyncing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                  Varianten re-sync
                </button>
                <button
                  onClick={() => setActiveTab("upload")}
                  className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-white text-xs font-bold tracking-widest uppercase px-4 py-2.5 transition-colors rounded-sm shadow-sm"
                >
                  <Plus size={14} />
                  Neues Produkt
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-16 bg-white border border-border rounded-sm text-muted text-sm">
                <RefreshCw size={20} className="animate-spin mx-auto mb-3" />
                Lädt...
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border rounded-sm bg-white">
                <Package size={32} className="mx-auto mb-4 text-border-dark" />
                <p className="text-muted text-sm mb-2">Noch keine Produkte.</p>
                <p className="text-xs text-muted mb-6">
                  Importiere deine Gelato Produkte oder erstelle neue.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab("gelato-sync")}
                    className="bg-gold hover:bg-gold-dark text-white text-xs font-bold tracking-widest uppercase px-5 py-2.5 transition-colors rounded-sm"
                  >
                    Gelato Sync →
                  </button>
                  <button
                    onClick={() => setActiveTab("upload")}
                    className="border border-border text-xs text-ink px-5 py-2.5 rounded-sm hover:border-gold transition-colors"
                  >
                    Manuell erstellen
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-border rounded-sm overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-bg-soft">
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold w-16">Bild</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold">Name</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold">Kategorie</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold">Varianten</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold">Druck</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold w-28">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-bg-soft transition-colors">
                        <td className="px-5 py-3">
                          <div className="w-10 h-14 relative bg-bg-soft rounded overflow-hidden">
                            {product.image_url ? (
                              <Image
                                src={product.image_url}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full bg-border" />
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 font-medium text-ink max-w-xs">
                          <p className="truncate">{product.name}</p>
                        </td>
                        <td className="px-5 py-3">
                          <span className="text-xs bg-bg-soft border border-border text-ink-soft rounded-full px-2.5 py-1 capitalize">
                            {product.category?.replace("-", " ")}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-muted text-xs">{product.variants?.length ?? 0}/20</td>
                        <td className="px-5 py-3">
                          {(() => {
                            const hasPdf = !!product.pdf_url;
                            const syncedCount = product.variants?.filter((v) => v.gelato_variant_id).length ?? 0;

                            if (hasPdf) {
                              return (
                                <span
                                  className="inline-flex items-center gap-1.5 text-xs text-green-600 font-medium"
                                  title="Druckdatei vorhanden — alle 20 Varianten über Gelato Order API erfüllbar"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                  Druckfertig
                                </span>
                              );
                            }
                            return (
                              <button
                                onClick={() => handlePushVariants(product.id)}
                                disabled={pushingId === product.id}
                                className="inline-flex items-center gap-1 text-xs text-amber-600 hover:text-gold border border-amber-200 hover:border-gold bg-amber-50 hover:bg-gold/5 px-2 py-1 rounded-sm transition-colors"
                                title="Druck-PDF hochladen → alle 20 Varianten werden erfüllbar"
                              >
                                {pushingId === product.id ? (
                                  <Loader2 size={10} className="animate-spin" />
                                ) : (
                                  <Upload size={10} />
                                )}
                                {syncedCount > 0 ? `${syncedCount}/20 · PDF` : "PDF hochladen"}
                              </button>
                            );
                          })()}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => { setEditProduct(product); setActiveTab("upload"); }}
                              className="p-2 text-muted hover:text-gold transition-colors rounded-sm hover:bg-bg-soft"
                              title="Bearbeiten"
                            >
                              <Pencil size={13} />
                            </button>
                            <a
                              href={`/de/product/${product.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-muted hover:text-ink transition-colors rounded-sm hover:bg-bg-soft"
                            >
                              <ExternalLink size={13} />
                            </a>
                            <button
                              onClick={() => handleDelete(product.id)}
                              disabled={deletingId === product.id}
                              className="p-2 text-muted hover:text-red-500 transition-colors rounded-sm hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {resyncResult && (
          <p className={`mt-3 text-xs px-3 py-2 rounded-sm border ${resyncResult.startsWith("Fehler") ? "text-red-500 bg-red-50 border-red-200" : "text-green-700 bg-green-50 border-green-200"}`}>
            {resyncResult}
          </p>
        )}

        {/* Hidden PDF input for push-variants action */}
        <input
          ref={pdfInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handlePdfSelected}
        />
        {pushError && (
          <p className="mt-3 text-xs text-red-500 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
            {pushError}
          </p>
        )}

        {/* ─── GELATO SYNC TAB ───────────────────────────────── */}
        {activeTab === "gelato-sync" && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-ink">Gelato Produkte importieren</h2>
              <p className="text-sm text-muted mt-1">
                Importiere deine bestehenden Gelato Produkte direkt in den VisualLabs Shop.
                Kategorie wird automatisch erkannt. 20 Varianten (A1–A4 × 5 Rahmen) werden angelegt.
              </p>
            </div>
            <GelatoSyncPanel onImportDone={fetchProducts} />
          </div>
        )}

        {/* ─── UPLOAD/EDIT TAB ───────────────────────────────── */}
        {activeTab === "upload" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {editProduct ? "Produkt bearbeiten" : "Neues Produkt erstellen"}
                </h2>
                <p className="text-sm text-muted mt-1">
                  {editProduct
                    ? `Bearbeite "${editProduct.name}"`
                    : "Lade ein neues Poster-PDF hoch und erstelle alle 20 Varianten automatisch."}
                </p>
              </div>
              {editProduct && (
                <button
                  onClick={() => { setEditProduct(null); }}
                  className="text-xs text-muted hover:text-ink transition-colors"
                >
                  ← Abbrechen
                </button>
              )}
            </div>
            <AdminUploadForm
              existingProduct={editProduct}
              onSuccess={() => {
                setEditProduct(null);
                setActiveTab("products");
                fetchProducts();
              }}
            />
          </div>
        )}

      </div>
    </div>
  );
}
