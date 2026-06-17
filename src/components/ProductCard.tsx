"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice, upgradeImageUrl } from "@/lib/utils";

interface Props {
  product: Product;
  locale: string;
}

export default function ProductCard({ product, locale }: Props) {
  const minPrice =
    product.variants?.reduce(
      (min, v) => (v.price < min ? v.price : min),
      Infinity
    ) ?? 0;

  return (
    <Link href={`/${locale}/product/${product.id}`} className="group block">
      {/* Image */}
      <div className="relative aspect-poster bg-bg-soft overflow-hidden">
        {product.image_url ? (
          <Image
            src={upgradeImageUrl(product.image_url)}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            quality={90}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={24} className="text-border-dark" />
          </div>
        )}

        {/* Hover CTA pill */}
        <div className="absolute inset-x-0 bottom-0 pb-4 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <span className="bg-white text-ink text-[10px] tracking-[0.22em] uppercase font-semibold px-5 py-2.5 shadow-lg">
            Details →
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="text-sm font-medium text-ink group-hover:text-gold transition-colors truncate leading-snug">
          {product.name}
        </h3>
        <p className="text-xs text-muted">
          {minPrice > 0 ? `ab ${formatPrice(minPrice)}` : ""}
        </p>
      </div>
    </Link>
  );
}
