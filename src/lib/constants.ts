import type { PaperSize, FrameColor } from "./types";

export const GELATO_SKUS: Record<PaperSize, Record<FrameColor, string>> = {
  A4: {
    "no-frame": "7c8265c8-3f94-4428-a77f-8e73374701c3",
    white: "d1d455fb-c2ea-4ba2-b0c8-e51a52307ad6",
    black: "2815ec15-14f5-44fb-8f84-b56f4ed1c1f5",
    wood: "6676dfda-d68c-431e-a751-aa39a3860229",
    "dark-wood": "f0de5b97-0000-4830-96a5-c358136d01f8",
  },
  A3: {
    "no-frame": "1f1bbd8b-b92c-4f90-932d-093a26208a88",
    white: "6663f4d4-7f8b-4b0f-be9a-0dd020093f8f",
    black: "a60328f5-b6d8-4503-b1e3-801fe14316da",
    wood: "85290202-1dfe-44dd-8f83-e07c059bfe04",
    "dark-wood": "bffc1731-252c-413c-a6ef-a6143a2012f2",
  },
  A2: {
    "no-frame": "a8968a54-2499-43b0-bae4-70d0d9b1fd5a",
    white: "1b421c1f-e313-49d9-8aad-7f2c14fa56ef",
    black: "b5f9eac0-e1a7-43ad-8346-d686ff2a2718",
    wood: "579ab6bd-7bc1-4939-acd8-cb41cc119cd1",
    "dark-wood": "e9b09574-50db-4b3a-845e-442b134ca18f",
  },
  A1: {
    "no-frame": "57ab8b60-be1a-4202-9abc-755e17d73ee5",
    white: "3392c41b-b104-4161-9c3d-b521c5678895",
    black: "469efa36-5fd1-45ee-94c4-f190c0478b59",
    wood: "abeb3c61-2ac2-4ee5-94d6-28460d214326",
    "dark-wood": "aa191137-3eeb-4e4d-aec3-abeb6db669f5",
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
