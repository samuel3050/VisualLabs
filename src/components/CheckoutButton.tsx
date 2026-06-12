"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export default function CheckoutButton() {
  const t = useTranslations("cart");
  const { state } = useCart();
  const locale = useLocale();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: state.items, locale }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading || state.items.length === 0}
      className={cn(
        "w-full flex items-center justify-center gap-2 text-sm font-semibold tracking-widest uppercase py-4 transition-all",
        loading
          ? "bg-gold/70 text-white cursor-not-allowed"
          : "bg-gold hover:bg-gold-dark text-white"
      )}
    >
      {loading ? "..." : (
        <>
          {t("checkout")}
          <ArrowRight size={14} />
        </>
      )}
    </button>
  );
}
