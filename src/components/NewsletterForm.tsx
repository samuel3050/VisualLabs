"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export default function NewsletterForm({ isDE }: { isDE: boolean }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim()) setSubmitted(true);
  }

  if (submitted) {
    return (
      <p className="text-sm text-gold font-semibold tracking-wide py-4">
        {isDE ? "✓ Danke! Willkommen in der Community." : "✓ Thank you! Welcome to the community."}
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={isDE ? "Deine E-Mail-Adresse" : "Your email address"}
        required
        className="flex-1 bg-white/8 border border-white/15 text-white placeholder:text-white/30 px-5 py-4 text-sm focus:outline-none focus:border-gold/60 transition-colors min-w-0"
      />
      <button
        type="submit"
        className="bg-gold hover:bg-gold-light text-white px-7 py-4 text-[11px] font-bold tracking-[0.2em] uppercase transition-colors duration-200 flex items-center justify-center gap-2 flex-shrink-0"
      >
        {isDE ? "ABONNIEREN" : "SUBSCRIBE"}
        <ArrowRight size={12} />
      </button>
    </form>
  );
}
