import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = "EUR", locale = "de-AT"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+|-+$/g, "")
    .trim();
}

/**
 * Upgrade a product image URL to a higher resolution.
 *
 * Gelato/Shopify thumbnails carry a `_WxH` size suffix in the filename and/or a
 * small `width` query param, which produces pixelated previews. We strip the
 * dimension suffix and request a large width so the print mockup renders sharp.
 * URLs from other hosts (Supabase, Gelato S3 full renders) are returned as-is.
 */
export function upgradeImageUrl(
  url: string | null | undefined,
  width = 1400
): string {
  if (!url) return "";
  try {
    const u = new URL(url);
    const isShopify =
      u.hostname.includes("shopify") || u.pathname.includes("/cdn/shop");
    if (isShopify) {
      // Strip Shopify size suffixes right before the extension:
      //  - named sizes:  _medium, _large, _grande, _small, _compact, _icon, _pico, _thumb, _master, _original
      //  - dimensional:  _100x100, _400x, _x600  (with optional _crop_center)
      u.pathname = u.pathname.replace(
        /_(pico|icon|thumb|small|compact|medium|large|grande|original|master|\d+x\d*|x\d+)(_crop_[a-z]+)?(?=\.[a-zA-Z0-9]+$)/i,
        ""
      );
      u.searchParams.set("width", String(width));
      return u.toString();
    }
    return url;
  } catch {
    return url;
  }
}
