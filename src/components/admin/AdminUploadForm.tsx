"use client";

import { useState, useRef, useEffect } from "react";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  FileText,
  Image as ImageIcon,
  UploadCloud,
  X,
  Sparkles,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface Props {
  existingProduct?: Product | null;
  onSuccess: () => void;
}

type Status = "idle" | "uploading" | "processing" | "success" | "error";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminUploadForm({ existingProduct, onSuccess }: Props) {
  const [name, setName] = useState(existingProduct?.name ?? "");
  const [nameDe, setNameDe] = useState(existingProduct?.name_de ?? "");
  const [category, setCategory] = useState(existingProduct?.category ?? "automotive");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [uploadPct, setUploadPct] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const pdfRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [dragField, setDragField] = useState<"pdf" | "preview" | null>(null);

  const busy = status === "uploading" || status === "processing";

  // Elapsed-time ticker while busy
  useEffect(() => {
    if (busy) {
      const start = Date.now();
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - start) / 1000));
      }, 200);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [busy]);

  const reset = () => {
    setStatus("idle");
    setMessage("");
    setUploadPct(0);
    setElapsed(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (!pdfFile && !existingProduct)) {
      setMessage("Name und PDF sind erforderlich.");
      setStatus("error");
      return;
    }

    setStatus("uploading");
    setMessage("");
    setUploadPct(0);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("name_de", nameDe || name);
    formData.append("category", category);
    if (pdfFile) formData.append("pdf", pdfFile);
    if (previewFile) formData.append("preview", previewFile);
    if (existingProduct) formData.append("productId", existingProduct.id);

    // Use XHR so we can show real upload progress + a processing stage
    const xhr = new XMLHttpRequest();
    xhr.open(existingProduct ? "PUT" : "POST", "/api/admin/products");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        setUploadPct(pct);
        // Once bytes are on the server, it starts creating variants / pushing to Gelato
        if (pct >= 100) setStatus("processing");
      }
    };

    xhr.upload.onload = () => setStatus("processing");

    xhr.onload = () => {
      let data: { error?: string; fulfillable?: boolean; variantsCreated?: number } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* ignore parse errors */
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        setStatus("success");
        setMessage(
          existingProduct
            ? "Produkt aktualisiert!"
            : "Produkt erstellt — 20 Varianten angelegt & sofort kaufbar."
        );
        setTimeout(onSuccess, 1800);
      } else {
        setStatus("error");
        setMessage(data.error ?? `Upload fehlgeschlagen (Status ${xhr.status}).`);
      }
    };

    xhr.onerror = () => {
      setStatus("error");
      setMessage("Netzwerkfehler — bitte erneut versuchen.");
    };

    xhr.send(formData);
  };

  const onDrop =
    (field: "pdf" | "preview") => (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragField(null);
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      if (field === "pdf" && file.type === "application/pdf") setPdfFile(file);
      if (field === "preview" && file.type.startsWith("image/")) setPreviewFile(file);
    };

  const steps = [
    { key: "uploading", label: "Datei-Upload" },
    { key: "processing", label: "Varianten anlegen" },
    { key: "success", label: "Kaufbar" },
  ] as const;

  const stepIndex =
    status === "uploading" ? 0 : status === "processing" ? 1 : status === "success" ? 2 : -1;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-border rounded-md shadow-sm overflow-hidden"
    >
      {/* ── Form body ──────────────────────────────────────────── */}
      <fieldset disabled={busy} className={cn("p-6 space-y-6", busy && "opacity-50")}>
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
              className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none transition-colors rounded-sm"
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
              className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none transition-colors rounded-sm"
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
              className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none transition-colors appearance-none rounded-sm cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label_de} / {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* PDF Upload */}
          <div>
            <label className="block text-xs tracking-widest uppercase text-ink-soft font-semibold mb-2">
              Druckdatei (PDF) {!existingProduct && "*"}
            </label>
            <div
              onClick={() => pdfRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragField("pdf");
              }}
              onDragLeave={() => setDragField(null)}
              onDrop={onDrop("pdf")}
              className={cn(
                "relative border border-dashed px-4 py-6 cursor-pointer transition-colors text-center rounded-sm",
                dragField === "pdf"
                  ? "border-gold bg-gold/10"
                  : pdfFile
                  ? "border-gold bg-gold/5"
                  : "border-border hover:border-gold/60 bg-bg-soft"
              )}
            >
              {pdfFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPdfFile(null);
                    if (pdfRef.current) pdfRef.current.value = "";
                  }}
                  className="absolute top-2 right-2 p-1 text-muted hover:text-red-500"
                >
                  <X size={14} />
                </button>
              )}
              <FileText
                size={22}
                className={cn("mx-auto mb-2", pdfFile ? "text-gold" : "text-muted")}
              />
              <p
                className={cn(
                  "text-xs font-medium truncate px-4",
                  pdfFile ? "text-gold" : "text-ink-soft"
                )}
              >
                {pdfFile
                  ? pdfFile.name
                  : existingProduct
                  ? "Neues PDF (optional)"
                  : "PDF hierher ziehen oder klicken"}
              </p>
              <p className="text-xs text-muted mt-1">
                {pdfFile ? formatBytes(pdfFile.size) : "PDF-Format"}
              </p>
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
              onDragOver={(e) => {
                e.preventDefault();
                setDragField("preview");
              }}
              onDragLeave={() => setDragField(null)}
              onDrop={onDrop("preview")}
              className={cn(
                "relative border border-dashed px-4 py-6 cursor-pointer transition-colors text-center rounded-sm",
                dragField === "preview"
                  ? "border-gold bg-gold/10"
                  : previewFile
                  ? "border-gold bg-gold/5"
                  : "border-border hover:border-gold/60 bg-bg-soft"
              )}
            >
              {previewFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewFile(null);
                    if (previewRef.current) previewRef.current.value = "";
                  }}
                  className="absolute top-2 right-2 p-1 text-muted hover:text-red-500"
                >
                  <X size={14} />
                </button>
              )}
              <ImageIcon
                size={22}
                className={cn("mx-auto mb-2", previewFile ? "text-gold" : "text-muted")}
              />
              <p
                className={cn(
                  "text-xs font-medium truncate px-4",
                  previewFile ? "text-gold" : "text-ink-soft"
                )}
              >
                {previewFile
                  ? previewFile.name
                  : existingProduct?.image_url
                  ? "Neues Bild (optional)"
                  : "Bild hierher ziehen oder klicken"}
              </p>
              <p className="text-xs text-muted mt-1">
                {previewFile ? formatBytes(previewFile.size) : "JPG, PNG oder WEBP"}
              </p>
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
          <p className="text-xs tracking-widest uppercase text-gold font-semibold mb-3 flex items-center gap-1.5">
            <Sparkles size={13} />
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
      </fieldset>

      {/* ── Progress panel (during upload/processing) ───────────── */}
      {(busy || status === "success") && (
        <div className="px-6 pb-2">
          <div className="border border-border rounded-md bg-bg-soft p-5">
            {/* Stepper */}
            <div className="flex items-center mb-4">
              {steps.map((step, i) => {
                const done = stepIndex > i || status === "success";
                const active = stepIndex === i && status !== "success";
                return (
                  <div key={step.key} className="flex items-center flex-1 last:flex-none">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors",
                          done
                            ? "bg-green-500 text-white"
                            : active
                            ? "bg-gold text-white"
                            : "bg-border text-muted"
                        )}
                      >
                        {done ? (
                          <CheckCircle size={14} />
                        ) : active ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          i + 1
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-xs font-medium whitespace-nowrap",
                          done || active ? "text-ink" : "text-muted"
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                    {i < steps.length - 1 && (
                      <div
                        className={cn(
                          "flex-1 h-px mx-3 transition-colors",
                          stepIndex > i ? "bg-green-400" : "bg-border"
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="h-2 w-full bg-border rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  status === "success" ? "bg-green-500" : "bg-gold",
                  status === "processing" && "animate-pulse"
                )}
                style={{
                  width:
                    status === "uploading"
                      ? `${Math.max(uploadPct, 3)}%`
                      : "100%",
                }}
              />
            </div>

            {/* Status line */}
            <div className="flex items-center justify-between mt-2.5 text-xs">
              <span className="text-ink-soft font-medium">
                {status === "uploading" && `Datei wird hochgeladen… ${uploadPct}%`}
                {status === "processing" && "20 Varianten werden angelegt…"}
                {status === "success" && "Abgeschlossen!"}
              </span>
              <span className="text-muted tabular-nums">{elapsed}s</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Footer: messages + submit ───────────────────────────── */}
      <div className="px-6 py-5 border-t border-border bg-white space-y-4">
        {message && (status === "success" || status === "error") && (
          <div
            className={cn(
              "flex items-center gap-2 text-sm p-3 rounded-sm",
              status === "success"
                ? "text-green-700 bg-green-50 border border-green-200"
                : "text-red-600 bg-red-50 border border-red-200"
            )}
          >
            {status === "success" ? (
              <CheckCircle size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            {message}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={busy || status === "success"}
            className="flex items-center gap-2 bg-gold hover:bg-gold-dark disabled:bg-gold/50 disabled:cursor-not-allowed text-white text-xs font-bold tracking-[0.2em] uppercase px-8 py-4 transition-colors rounded-sm shadow-sm"
          >
            {busy ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <UploadCloud size={14} />
            )}
            {status === "uploading"
              ? "Wird hochgeladen…"
              : status === "processing"
              ? "Wird verarbeitet…"
              : status === "success"
              ? "Erfolgreich"
              : existingProduct
              ? "Änderungen speichern"
              : "Produkt erstellen"}
          </button>

          {status === "error" && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-muted hover:text-ink transition-colors"
            >
              Zurücksetzen
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
