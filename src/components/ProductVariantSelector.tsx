"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";
import { PAPER_SIZES, FRAME_COLORS, FRAME_LABELS } from "@/lib/constants";
import type { Product, PaperSize, FrameColor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ShoppingBag, Check } from "lucide-react";

interface Props {
  product: Product;
  locale: string;
}

export default function ProductVariantSelector({ product, locale }: Props) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<PaperSize>("A3");
  const [selectedFrame, setSelectedFrame] = useState<FrameColor>("no-frame");
  const [added, setAdded] = useState(false);

  const variants = product.variants ?? [];

  const currentVariant = variants.find(
    (v) => v.size === selectedSize && v.frame === selectedFrame
  );

  const availableSizes = PAPER_SIZES.filter((size) =>
    variants.some((v) => v.size === size)
  );

  const availableFrames = FRAME_COLORS.filter((frame) =>
    variants.some((v) => v.frame === frame)
  );

  const frameLabel = (frame: FrameColor) => {
    const labels = FRAME_LABELS[frame];
    return locale === "de" ? labels.de : labels.en;
  };

  const handleAddToCart = () => {
    if (!currentVariant) return;
    addItem(product, currentVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Size Selector */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs tracking-widest uppercase text-ink-soft font-semibold">
            {locale === "de" ? "Größe" : "Size"}
          </p>
          <p className="text-xs text-muted">
            {selectedSize === "A4" ? "21×30 cm" : selectedSize === "A3" ? "30×42 cm" : selectedSize === "A2" ? "42×60 cm" : "60×84 cm"}
          </p>
        </div>
        <div className="flex gap-2">
          {availableSizes.map((size) => (
            <button
              key={size}
              onClick={() => setSelectedSize(size)}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium border transition-all rounded-sm",
                selectedSize === size
                  ? "border-gold bg-gold text-white"
                  : "border-border text-ink-soft hover:border-gold-dark hover:text-ink bg-white"
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Frame Selector */}
      <div>
        <p className="text-xs tracking-widest uppercase text-ink-soft font-semibold mb-3">
          {locale === "de" ? "Rahmen" : "Frame"}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {availableFrames.map((frame) => {
            const variant = variants.find(
              (v) => v.size === selectedSize && v.frame === frame
            );
            const isSelected = selectedFrame === frame;
            return (
              <button
                key={frame}
                onClick={() => setSelectedFrame(frame)}
                className={cn(
                  "px-3 py-3 text-left border transition-all rounded-sm",
                  isSelected
                    ? "border-gold bg-gold/5 ring-1 ring-gold/30"
                    : "border-border bg-white hover:border-gold/40"
                )}
              >
                {/* Frame color swatch */}
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn(
                    "w-3 h-3 rounded-full border",
                    frame === "no-frame" ? "bg-transparent border-dashed border-border-dark" :
                    frame === "white" ? "bg-white border-border-dark" :
                    frame === "black" ? "bg-ink border-ink" :
                    frame === "wood" ? "bg-amber-700 border-amber-800" :
                    "bg-stone-800 border-stone-900"
                  )} />
                  <p className={cn(
                    "text-xs font-medium leading-tight",
                    isSelected ? "text-gold" : "text-ink"
                  )}>
                    {frameLabel(frame)}
                  </p>
                </div>
                <p className="text-xs text-muted pl-5">
                  {variant ? formatPrice(variant.price) : "—"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price */}
      {currentVariant && (
        <div className="bg-bg-soft rounded-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">{locale === "de" ? "Gesamtpreis" : "Total price"}</p>
            <p className="text-2xl font-bold text-ink mt-0.5">
              {formatPrice(currentVariant.price)}
            </p>
          </div>
          <p className="text-xs text-muted text-right max-w-[120px]">
            {locale === "de" ? "inkl. MwSt.\nzzgl. Versand" : "incl. VAT\nexcl. shipping"}
          </p>
        </div>
      )}

      {/* Add to Cart */}
      <button
        onClick={handleAddToCart}
        disabled={!currentVariant}
        className={cn(
          "w-full py-4 text-sm font-bold tracking-[0.15em] uppercase transition-all flex items-center justify-center gap-3 rounded-sm",
          added
            ? "bg-green-500 text-white"
            : currentVariant
            ? "bg-gold hover:bg-gold-dark text-white shadow-sm hover:shadow-md"
            : "bg-border text-muted cursor-not-allowed"
        )}
      >
        {added ? (
          <>
            <Check size={16} />
            {locale === "de" ? "Hinzugefügt!" : "Added to Cart!"}
          </>
        ) : (
          <>
            <ShoppingBag size={16} />
            {locale === "de" ? "In den Warenkorb" : "Add to Cart"}
          </>
        )}
      </button>
    </div>
  );
}
