import type { PaperSize, FrameColor } from "./types";

// Actual Gelato catalog productUids — verified live from the store API.
export const GELATO_SKUS: Record<PaperSize, Record<FrameColor, string>> = {
  A4: {
    "no-frame": "flat_a4-8x12-inch_170-gsm-65lb-uncoated_4-0_ver",
    white:      "framed_poster_210x297mm-8x12-inch_white_wood_w12xt22-mm_plexiglass_a4-8x12-inch_170-gsm-65lb-uncoated_4-0_ver",
    black:      "framed_poster_210x297mm-8x12-inch_black_wood_w12xt22-mm_plexiglass_a4-8x12-inch_170-gsm-65lb-uncoated_4-0_ver",
    wood:       "framed_poster_210x297mm-8x12-inch_natural-wood_wood_w12xt22-mm_plexiglass_a4-8x12-inch_170-gsm-65lb-uncoated_4-0_ver",
    "dark-wood":"framed_poster_210x297mm-8x12-inch_dark-wood_wood_w12xt22-mm_plexiglass_a4-8x12-inch_170-gsm-65lb-uncoated_4-0_ver",
  },
  A3: {
    "no-frame": "flat_a3_170-gsm-65lb-uncoated_4-0_ver",
    white:      "framed_poster_a3_white_wood_w12xt22-mm_plexiglass_a3_170-gsm-65lb-uncoated_4-0_ver",
    black:      "framed_poster_a3_black_wood_w12xt22-mm_plexiglass_a3_170-gsm-65lb-uncoated_4-0_ver",
    wood:       "framed_poster_a3_natural-wood_wood_w12xt22-mm_plexiglass_a3_170-gsm-65lb-uncoated_4-0_ver",
    "dark-wood":"framed_poster_a3_dark-wood_wood_w12xt22-mm_plexiglass_a3_170-gsm-65lb-uncoated_4-0_ver",
  },
  A2: {
    "no-frame": "flat_a2_170-gsm-65lb-uncoated_4-0_ver",
    white:      "framed_poster_a2_white_wood_w12xt22-mm_plexiglass_a2_170-gsm-65lb-uncoated_4-0_ver",
    black:      "framed_poster_a2_black_wood_w12xt22-mm_plexiglass_a2_170-gsm-65lb-uncoated_4-0_ver",
    wood:       "framed_poster_a2_natural-wood_wood_w12xt22-mm_plexiglass_a2_170-gsm-65lb-uncoated_4-0_ver",
    "dark-wood":"framed_poster_a2_dark-wood_wood_w12xt22-mm_plexiglass_a2_170-gsm-65lb-uncoated_4-0_ver",
  },
  A1: {
    "no-frame": "flat_a1_170-gsm-65lb-uncoated_4-0_ver",
    white:      "framed_poster_a1_white_wood_w12xt22-mm_plexiglass_a1_170-gsm-65lb-uncoated_4-0_ver",
    black:      "framed_poster_a1_black_wood_w12xt22-mm_plexiglass_a1_170-gsm-65lb-uncoated_4-0_ver",
    wood:       "framed_poster_a1_natural-wood_wood_w12xt22-mm_plexiglass_a1_170-gsm-65lb-uncoated_4-0_ver",
    "dark-wood":"framed_poster_a1_dark-wood_wood_w12xt22-mm_plexiglass_a1_170-gsm-65lb-uncoated_4-0_ver",
  },
};

export const VARIANT_PRICES: Record<PaperSize, Record<FrameColor, number>> = {
  A4: {
    "no-frame": 17.99,
    white: 39.99,
    black: 39.99,
    wood: 39.99,
    "dark-wood": 39.99,
  },
  A3: {
    "no-frame": 21.99,
    white: 54.99,
    black: 54.99,
    wood: 54.99,
    "dark-wood": 54.99,
  },
  A2: {
    "no-frame": 25.99,
    white: 69.99,
    black: 69.99,
    wood: 69.99,
    "dark-wood": 69.99,
  },
  A1: {
    "no-frame": 29.99,
    white: 84.99,
    black: 84.99,
    wood: 84.99,
    "dark-wood": 84.99,
  },
};

export const PAPER_SIZES: PaperSize[] = ["A4", "A3", "A2", "A1"];
export const FRAME_COLORS: FrameColor[] = [
  "no-frame",
  "white",
  "black",
  "wood",
  "dark-wood",
];

export const CATEGORIES = [
  { id: "automotive", label: "Automotive", label_de: "Automotive" },
  { id: "modern-art", label: "Modern Art", label_de: "Moderne Kunst" },
  { id: "street", label: "Street", label_de: "Street" },
  { id: "design", label: "Design", label_de: "Design" },
] as const;

export const FRAME_LABELS: Record<FrameColor, { en: string; de: string }> = {
  "no-frame": { en: "No Frame", de: "Ohne Rahmen" },
  white: { en: "White Frame", de: "Weißer Rahmen" },
  black: { en: "Black Frame", de: "Schwarzer Rahmen" },
  wood: { en: "Wood Frame", de: "Holzrahmen" },
  "dark-wood": { en: "Dark Wood Frame", de: "Dunkler Holzrahmen" },
};
