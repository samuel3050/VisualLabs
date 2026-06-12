import type { Category } from "./types";

const AUTOMOTIVE_KEYWORDS = [
  "porsche", "bmw", "mercedes", "ferrari", "lamborghini", "mclaren", "audi",
  "nissan", "toyota", "mazda", "honda", "koenigsegg", "rimac", "mitsubishi",
  "subaru", "jaguar", "tesla", "bugatti", "pagani", "alfa", "bentley",
  "rolls", "aston", "maserati", "ford", "dodge", "chevrolet", "volkswagen",
  "gt3", "gt4", "turbo", "nsx", "supra", "skyline", "impreza", "evo",
  "cayman", "taycan", "gullwing", "automotive", "car", "auto", "vehicle",
  "rennwagen", "sportwagen",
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
  "aperitif", "food", "drink", "nuances", "atelier",
];

export function detectCategory(title: string): Category {
  const lower = title.toLowerCase();

  if (AUTOMOTIVE_KEYWORDS.some((kw) => lower.includes(kw))) return "automotive";
  if (STREET_KEYWORDS.some((kw) => lower.includes(kw))) return "street";
  if (DESIGN_KEYWORDS.some((kw) => lower.includes(kw))) return "design";

  return "modern-art";
}

// Map Gelato productUid → our size
export function gelatoUidToSize(productUid: string): "A1" | "A2" | "A3" | "A4" | null {
  if (productUid.includes("_a1_") || productUid.includes("-a1-")) return "A1";
  if (productUid.includes("_a2_") || productUid.includes("-a2-")) return "A2";
  if (productUid.includes("_a3_") || productUid.includes("-a3-")) return "A3";
  if (productUid.includes("_a4_") || productUid.includes("8x12")) return "A4";
  if (productUid.includes("a1")) return "A1";
  if (productUid.includes("a2")) return "A2";
  if (productUid.includes("a3")) return "A3";
  if (productUid.includes("a4")) return "A4";
  return null;
}
