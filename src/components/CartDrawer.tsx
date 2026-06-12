"use client";

import { useEffect } from "react";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";
import { FRAME_LABELS } from "@/lib/constants";
import CheckoutButton from "./CheckoutButton";

export default function CartDrawer() {
  const t = useTranslations("cart");
  const { state, closeCart, removeItem, updateQty, total } = useCart();
  const { items, isOpen } = state;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [closeCart]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/30 backdrop-blur-[2px] z-50 animate-fade-in"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-border z-50 flex flex-col animate-slide-in shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div>
            <h2 className="text-sm tracking-widest uppercase font-semibold text-ink">{t("title")}</h2>
            <p className="text-xs text-muted mt-0.5">{items.length} {items.length === 1 ? "item" : "items"}</p>
          </div>
          <button
            onClick={closeCart}
            className="p-1.5 text-muted hover:text-ink transition-colors rounded-full hover:bg-bg-soft"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
              <div className="w-16 h-16 rounded-full bg-bg-soft flex items-center justify-center">
                <ShoppingBag size={24} className="text-muted" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">{t("empty")}</p>
                <p className="text-xs text-muted mt-1">{t("emptyDesc")}</p>
              </div>
              <button
                onClick={closeCart}
                className="mt-2 text-xs tracking-widest uppercase text-gold hover:text-gold-dark transition-colors font-medium"
              >
                {t("browse")} →
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.variant.id} className="flex gap-4 py-2">
                  {/* Product image */}
                  <div className="relative w-20 h-24 flex-shrink-0 bg-bg-soft rounded overflow-hidden border border-border">
                    {item.product.image_url ? (
                      <Image
                        src={item.product.image_url}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag size={16} className="text-muted" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{item.product.name}</p>
                    <p className="text-xs text-muted mt-0.5">
                      {item.variant.size} — {FRAME_LABELS[item.variant.frame]?.en}
                    </p>
                    <p className="text-sm font-semibold text-gold mt-1">{formatPrice(item.variant.price)}</p>

                    <div className="flex items-center gap-2 mt-3">
                      <div className="flex items-center border border-border rounded-sm">
                        <button
                          onClick={() => updateQty(item.variant.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-muted hover:text-ink transition-colors"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="text-sm w-7 text-center text-ink font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.variant.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-muted hover:text-ink transition-colors"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.variant.id)}
                        className="ml-auto text-xs text-muted hover:text-red-500 transition-colors"
                      >
                        {t("remove")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-border space-y-4 bg-bg-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{t("subtotal")}</span>
              <span className="text-xl font-bold text-ink">{formatPrice(total)}</span>
            </div>
            {total >= 75 && (
              <p className="text-xs text-green-600 font-medium">✓ Free shipping applied</p>
            )}
            <CheckoutButton />
          </div>
        )}
      </div>
    </>
  );
}
