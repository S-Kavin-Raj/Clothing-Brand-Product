import { BrandKey } from "./brands";

export interface ProductRecord {
  id: string;
  brandId: BrandKey;
  skuPrefix: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  collection: string;
  /** Stored in integer minor units (paise). Demo placeholder only. */
  pricePaise: number;
  compareAtPaise?: number;
  fabricNote: string;
  colors: string[];
  sizes: string[];
  inStock: boolean;
  stockQty: number;
  isNew: boolean;
  isBestSeller: boolean;
  isPlaceholder: true;
}

export interface CartItem {
  productId: string;
  brandId: BrandKey;
  name: string;
  size: string;
  color: string;
  qty: number;
  unitPricePaise: number;
}

export interface Address {
  id: string;
  name: string;
  email: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pin: string;
}

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "return_requested";

export interface OrderRecord {
  ref: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentVerified: boolean;
  items: CartItem[];
  subtotalPaise: number;
  shippingPaise: number;
  discountPaise: number;
  totalPaise: number;
  couponCode?: string;
}

export function formatPaiseINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  return "₹" + rupees.toLocaleString("en-IN");
}
