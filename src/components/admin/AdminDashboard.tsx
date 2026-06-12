"use client";

import { useState, useEffect } from "react";
import { Plus, LogOut, Pencil, Trash2, ExternalLink, RefreshCw, Package } from "lucide-react";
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
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold">Gelato</th>
                      <th className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-muted font-semibold w-28">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-bg-soft transition-colors">
                        <td className="px-5 py-3">
                          <div className="w-10 h-14 relative bg-bg-soft rounded overflow-hidden border border-border">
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
                          {product.gelato_product_id ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-green-600 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                              Sync
                            </span>
                          ) : (
                            <span className="text-xs text-muted">Manuell</span>
                          )}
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
