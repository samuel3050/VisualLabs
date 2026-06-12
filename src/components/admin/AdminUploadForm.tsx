"use client";

import { useState, useRef } from "react";
import { Loader2, CheckCircle, AlertCircle, FileText, Image } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface Props {
  existingProduct?: Product | null;
  onSuccess: () => void;
}

type Status = "idle" | "uploading" | "success" | "error";

export default function AdminUploadForm({ existingProduct, onSuccess }: Props) {
  const [name, setName] = useState(existingProduct?.name ?? "");
  const [nameDe, setNameDe] = useState(existingProduct?.name_de ?? "");
  const [category, setCategory] = useState(existingProduct?.category ?? "automotive");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [pushToGelato, setPushToGelato] = useState(true);
  const pdfRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (!pdfFile && !existingProduct)) {
      setMessage("Name und PDF sind erforderlich.");
      setStatus("error");
      return;
    }

    setStatus("uploading");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("name_de", nameDe || name);
      formData.append("category", category);
      formData.append("pushToGelato", String(pushToGelato));
      if (pdfFile) formData.append("pdf", pdfFile);
      if (previewFile) formData.append("preview", previewFile);
      if (existingProduct) formData.append("productId", existingProduct.id);

      const res = await fetch("/api/admin/products", {
        method: existingProduct ? "PUT" : "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Upload fehlgeschlagen");
      }

      setStatus("success");
      setMessage(existingProduct ? "Produkt aktualisiert!" : "Produkt erstellt! 20 Varianten wurden angelegt.");
      setTimeout(onSuccess, 1800);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Ein Fehler ist aufgetreten.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-border rounded-sm shadow-sm p-6 space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Name EN */}
        <div>
          <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
            Name (EN) *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z.B. Ferrari 250 GTO"
            className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold transition-colors rounded-sm"
            required
          />
        </div>

        {/* Name DE */}
        <div>
          <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
            Name (DE)
          </label>
          <input
            type="text"
            value={nameDe}
            onChange={(e) => setNameDe(e.target.value)}
            placeholder="Optionaler deutscher Name"
            className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold transition-colors rounded-sm"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
            Kategorie *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold transition-colors appearance-none rounded-sm cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label_de} / {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Gelato toggle */}
        <div className="flex items-end gap-3 pb-3">
          <button
            type="button"
            onClick={() => setPushToGelato(!pushToGelato)}
            className={cn(
              "relative w-11 h-6 rounded-full transition-colors flex-shrink-0",
              pushToGelato ? "bg-gold" : "bg-border-dark"
            )}
          >
            <span
              className={cn(
                "absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform",
                pushToGelato ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <div>
            <p className="text-sm font-medium text-ink">Zu Gelato pushen</p>
            <p className="text-xs text-muted">{pushToGelato ? "Wird direkt an Gelato gesendet" : "Nur lokal speichern"}</p>
          </div>
        </div>

        {/* PDF Upload */}
        <div>
          <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
            Poster PDF {!existingProduct && "*"}
          </label>
          <div
            onClick={() => pdfRef.current?.click()}
            className={cn(
              "border border-dashed px-4 py-5 cursor-pointer transition-colors text-center rounded-sm",
              pdfFile
                ? "border-gold bg-gold/5"
                : "border-border hover:border-gold/60 bg-bg-soft"
            )}
          >
            <FileText size={20} className={cn("mx-auto mb-2", pdfFile ? "text-gold" : "text-muted")} />
            <p className={cn("text-xs font-medium", pdfFile ? "text-gold" : "text-muted")}>
              {pdfFile ? pdfFile.name : (existingProduct ? "Neues PDF (optional)" : "PDF hierher ziehen oder klicken")}
            </p>
            {!pdfFile && <p className="text-xs text-muted mt-1">PDF-Format erforderlich</p>}
          </div>
          <input
            ref={pdfRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {/* Preview Image */}
        <div>
          <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
            Vorschaubild (JPG/PNG/WEBP)
          </label>
          <div
            onClick={() => previewRef.current?.click()}
            className={cn(
              "border border-dashed px-4 py-5 cursor-pointer transition-colors text-center rounded-sm",
              previewFile
                ? "border-gold bg-gold/5"
                : "border-border hover:border-gold/60 bg-bg-soft"
            )}
          >
            <Image size={20} className={cn("mx-auto mb-2", previewFile ? "text-gold" : "text-muted")} />
            <p className={cn("text-xs font-medium", previewFile ? "text-gold" : "text-muted")}>
              {previewFile ? previewFile.name : (existingProduct?.image_url ? "Neues Bild (optional)" : "Bild hierher ziehen oder klicken")}
            </p>
            {!previewFile && <p className="text-xs text-muted mt-1">JPG, PNG oder WEBP</p>}
          </div>
          <input
            ref={previewRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setPreviewFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {/* Variant info box */}
      <div className="bg-bg-soft border border-border rounded-sm p-4">
        <p className="text-xs tracking-widest uppercase text-gold font-semibold mb-3">
          Automatisch erstellte Varianten (20 Stück)
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted">
          <span>A4 ohne Rahmen: €17,99</span>
          <span>A3 ohne Rahmen: €21,99</span>
          <span>A2 ohne Rahmen: €25,99</span>
          <span>A1 ohne Rahmen: €29,99</span>
          <span>A4 mit Rahmen: €39,99</span>
          <span>A3 mit Rahmen: €54,99</span>
          <span>A2 mit Rahmen: €69,99</span>
          <span>A1 mit Rahmen: €84,99</span>
        </div>
        <p className="text-xs text-muted mt-2">
          Rahmenoptionen: Weiß · Schwarz · Holz · Dunkles Holz
        </p>
      </div>

      {/* Status message */}
      {message && (
        <div className={cn(
          "flex items-center gap-2 text-sm p-3 rounded-sm",
          status === "success" ? "text-green-700 bg-green-50 border border-green-200" : "text-red-600 bg-red-50 border border-red-200"
        )}>
          {status === "success" ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {message}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === "uploading" || status === "success"}
        className="flex items-center gap-2 bg-gold hover:bg-gold-dark disabled:bg-gold/60 text-white text-xs font-bold tracking-[0.2em] uppercase px-8 py-4 transition-colors rounded-sm shadow-sm"
      >
        {status === "uploading" && <Loader2 size={14} className="animate-spin" />}
        {status === "uploading"
          ? "Wird hochgeladen..."
          : existingProduct
          ? "Änderungen speichern"
          : "Produkt erstellen →"}
      </button>
    </form>
  );
}
