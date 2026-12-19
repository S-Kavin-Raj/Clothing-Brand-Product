import React, { createContext, useContext, useEffect, useState } from "react";
import { placeholderProducts } from "@ds/catalog";
import { Address, CartItem, OrderRecord, ProductRecord } from "@ds/types";

interface StoreContextValue {
  products: ProductRecord[];
  bag: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  addresses: Address[];
  coupon: string | null;
  quickProduct: ProductRecord | null;
  sizeGuideOpen: boolean;
  notice: string;
  userEmail: string | null;
  addToBag: (item: CartItem) => void;
  updateQty: (index: number, qty: number) => void;
  removeFromBag: (index: number) => void;
  clearBag: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  placeDemoOrder: (address: Address, paymentMethod: string) => OrderRecord;
  cancelDemoOrder: (ref: string) => void;
  requestReturn: (ref: string) => void;
  saveAddress: (addr: Omit<Address, "id">) => void;
  deleteAddress: (id: string) => void;
  setQuickProduct: (p: ProductRecord | null) => void;
  setSizeGuideOpen: (open: boolean) => void;
  toast: (msg: string) => void;
  setUserEmail: (email: string | null) => void;
  totals: {
    subtotalPaise: number;
    shippingPaise: number;
    discountPaise: number;
    totalPaise: number;
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<CartItem[]>(() => readLocal("ib_bag", []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readLocal("ib_wishlist", []),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readLocal("ib_orders", []),
  );
  const [addresses, setAddresses] = useState<Address[]>(() =>
    readLocal("ib_addresses", []),
  );
  const [coupon, setCoupon] = useState<string | null>(null);
  const [quickProduct, setQuickProduct] = useState<ProductRecord | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("ib_bag", JSON.stringify(bag));
  }, [bag]);
  useEffect(() => {
    localStorage.setItem("ib_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    localStorage.setItem("ib_orders", JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem("ib_addresses", JSON.stringify(addresses));
  }, [addresses]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const subtotalPaise = bag.reduce((s, i) => s + i.unitPricePaise * i.qty, 0);
  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= 149900 ? 0 : 9900;
  const discountPaise =
    coupon === "STYLE10" ? Math.round(subtotalPaise * 0.1) : 0;
  const totalPaise = Math.max(0, subtotalPaise + shippingPaise - discountPaise);

  function toast(msg: string) {
    setNotice(msg);
  }

  function addToBag(item: CartItem) {
    setBag((prev) => {
      const idx = prev.findIndex(
        (x) =>
          x.productId === item.productId &&
          x.size === item.size &&
          x.color === item.color,
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + item.qty };
        return copy;
      }
      return [...prev, item];
    });
    toast("Added to bag");
  }

  function updateQty(index: number, qty: number) {
    if (qty < 1) return;
    setBag((prev) => prev.map((it, i) => (i === index ? { ...it, qty } : it)));
  }

  function removeFromBag(index: number) {
    setBag((prev) => prev.filter((_, i) => i !== index));
    toast("Removed from bag");
  }

  function clearBag() {
    setBag([]);
    setCoupon(null);
  }

  function toggleWishlist(productId: string) {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      toast(exists ? "Removed from wishlist" : "Saved to wishlist");
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  }

  function applyCoupon(code: string) {
    if (code.trim().toUpperCase() === "STYLE10") {
      setCoupon("STYLE10");
      toast("Coupon STYLE10 applied (10% demo discount)");
      return true;
    }
    toast("Invalid coupon code");
    return false;
  }

  function placeDemoOrder(address: Address, paymentMethod: string): OrderRecord {
    const order: OrderRecord = {
      ref: `IB-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleDateString("en-IN"),
      status: "confirmed",
      paymentMethod,
      paymentVerified: false,
      items: [...bag],
      subtotalPaise,
      shippingPaise,
      discountPaise,
      totalPaise,
      couponCode: coupon || undefined,
    };
    setOrders((prev) => [order, ...prev]);
    saveAddress({
      name: address.name,
      email: address.email,
      phone: address.phone,
      line1: address.line1,
      city: address.city,
      state: address.state,
      pin: address.pin,
    });
    clearBag();
    return order;
  }

  function cancelDemoOrder(ref: string) {
    setOrders((prev) =>
      prev.map((o) => (o.ref === ref ? { ...o, status: "cancelled" } : o)),
    );
    toast("Demo order cancelled");
  }

  function requestReturn(ref: string) {
    setOrders((prev) =>
      prev.map((o) =>
        o.ref === ref ? { ...o, status: "return_requested" } : o,
      ),
    );
    toast("Return request recorded (demo)");
  }

  function saveAddress(addr: Omit<Address, "id">) {
    setAddresses((prev) => [
      { ...addr, id: `addr-${Date.now()}` },
      ...prev.filter((a) => a.line1 !== addr.line1),
    ]);
  }

  function deleteAddress(id: string) {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    toast("Address removed");
  }

  return (
    <StoreContext.Provider
      value={{
        products: placeholderProducts,
        bag,
        wishlist,
        orders,
        addresses,
        coupon,
        quickProduct,
        sizeGuideOpen,
        notice,
        userEmail,
        addToBag,
        updateQty,
        removeFromBag,
        clearBag,
        toggleWishlist,
        applyCoupon,
        removeCoupon: () => setCoupon(null),
        placeDemoOrder,
        cancelDemoOrder,
        requestReturn,
        saveAddress,
        deleteAddress,
        setQuickProduct,
        setSizeGuideOpen,
        toast,
        setUserEmail,
        totals: { subtotalPaise, shippingPaise, discountPaise, totalPaise },
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
