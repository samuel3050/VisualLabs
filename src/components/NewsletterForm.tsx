"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

export default function NewsletterForm({ isDE }: { isDE: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale: isDE ? "de" : "en" }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p className="py-4 text-sm font-semibold tracking-wide text-gold">
        {isDE ? "✓ Danke! Willkommen in der Community." : "✓ Thank you! Welcome to the community."}
      </p>
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder={isDE ? "Deine E-Mail-Adresse" : "Your email address"}
          required
          className="min-w-0 flex-1 border border-white bg-white px-5 py-4 text-sm text-ink transition-colors placeholder:text-muted focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="flex flex-shrink-0 items-center justify-center gap-2 bg-gold px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors duration-200 hover:bg-gold-light disabled:opacity-60"
        >
          {status === "loading" ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <>
              {isDE ? "ABONNIEREN" : "SUBSCRIBE"}
              <ArrowRight size={12} />
            </>
          )}
        </button>
      </form>
      {status === "error" && (
        <p className="mt-3 text-xs text-red-400">
          {isDE
            ? "Etwas ist schiefgelaufen. Bitte versuche es erneut."
            : "Something went wrong. Please try again."}
        </p>
      )}
    </>
  );
}
