import type { Category, PaperSize, FrameColor } from "./types";
import { GELATO_SKUS, PAPER_SIZES, FRAME_COLORS } from "./constants";

const AUTOMOTIVE_KEYWORDS = [
  "porsche", "bmw", "mercedes", "ferrari", "lamborghini", "mclaren", "audi",
  "nissan", "toyota", "mazda", "honda", "koenigsegg", "rimac", "mitsubishi",
  "subaru", "jaguar", "tesla", "bugatti", "pagani", "alfa", "bentley",
  "rolls", "aston", "maserati", "ford", "dodge", "chevrolet", "volkswagen",
  "gt3", "gt4", "turbo", "nsx", "supra", "skyline", "impreza", "evo",
  "cayman", "taycan", "gullwing", "automotive", "car", "auto", "vehicle",
  "rennwagen", "sportwagen", "range rover", "range", "rover", "lancer",
];

const STREET_KEYWORDS = [
  "stussy", "street", "surf", "surfer", "skate", "bmx", "cycling", "bicycle",
  "bike", "rider", "ride", "urban", "graffiti", "hip-hop", "culture",
  "longboard", "snowboard", "extreme", "sport", "ocean", "wave",
];

const DESIGN_KEYWORDS = [
  "bauhaus", "brutalism", "typography", "alphabet", "letter", "font",
  "graphic design", "propaganda", "vintage", "retro", "soviet", "futurism",
  "constructivism", "poster design", "aperol", "campari", "italian",
  "aperitif", "food", "drink", "nuances", "atelier", "abstract", "earth tones",
  "geometric", "minimal",
];

export function detectCategory(title: string): Category {
  const lower = title.toLowerCase();

  if (AUTOMOTIVE_KEYWORDS.some((kw) => lower.includes(kw))) return "automotive";
  if (STREET_KEYWORDS.some((kw) => lower.includes(kw))) return "street";
  if (DESIGN_KEYWORDS.some((kw) => lower.includes(kw))) return "design";

  return "modern-art";
}

/**
 * Map a Gelato productUid exactly to { size, frame }.
 * Uses the GELATO_SKUS table — works for both no-frame and framed variants.
 */
export function gelatoUidToVariant(
  productUid: string
): { size: PaperSize; frame: FrameColor } | null {
  for (const size of PAPER_SIZES) {
    for (const frame of FRAME_COLORS) {
      if (GELATO_SKUS[size][frame] === productUid) {
        return { size, frame };
      }
    }
  }
  return null;
}

/** Convenience wrapper — returns only the size (kept for compatibility). */
export function gelatoUidToSize(productUid: string): PaperSize | null {
  return gelatoUidToVariant(productUid)?.size ?? null;
}
