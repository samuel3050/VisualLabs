export type Category = "automotive" | "modern-art" | "street" | "design";

export type PaperSize = "A1" | "A2" | "A3" | "A4";
export type FrameColor = "no-frame" | "white" | "black" | "wood" | "dark-wood";

export interface Variant {
  id: string;
  product_id: string;
  size: PaperSize;
  frame: FrameColor;
  price: number;
  gelato_sku: string;
  gelato_variant_id?: string | null;
}

export interface Product {
  id: string;
  name: string;
  name_de?: string;
  category: Category;
  image_url: string;
  pdf_url?: string;
  gelato_product_id?: string;
  created_at: string;
  variants?: Variant[];
}

export interface CartItem {
  product: Product;
  variant: Variant;
  quantity: number;
}

export interface Order {
  id: string;
  stripe_session_id: string;
  gelato_order_id?: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  items: CartItem[];
  total: number;
  created_at: string;
  shipping_address?: ShippingAddress;
}

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  postal_code: string;
  country: string;
}
