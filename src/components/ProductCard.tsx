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
  const minPrice = product.variants?.reduce(
    (min, v) => (v.price < min ? v.price : min),
    Infinity
  ) ?? 0;

  return (
    <Link href={`/${locale}/product/${product.id}`} className="group block">
      {/* Image area */}
      <div className="relative aspect-poster bg-bg-soft overflow-hidden rounded-sm">
        {product.image_url ? (
          <Image
            src={upgradeImageUrl(product.image_url)}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            quality={90}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={28} className="text-border-dark" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-all duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
          <span className="bg-white text-ink text-xs tracking-widest uppercase font-semibold px-4 py-2 shadow-md">
            Details →
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="text-sm font-medium text-ink group-hover:text-gold transition-colors truncate leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            {minPrice > 0 ? `ab ${formatPrice(minPrice)}` : ""}
          </p>
          <p className="text-xs text-gold font-medium capitalize">
            {product.category?.replace("-", " ")}
          </p>
        </div>
      </div>
    </Link>
  );
}
