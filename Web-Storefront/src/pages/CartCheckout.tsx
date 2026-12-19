import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { brands } from "@ds/brands";
import { productPlaceholder } from "@ds/placeholder";
import { formatPaiseINR } from "@ds/types";
import { EmptyState } from "../components/Overlays";
import { useStore } from "../store";

export function BagPage() {
  const { bag, updateQty, removeFromBag, coupon, applyCoupon, removeCoupon, totals } =
    useStore();
  const [code, setCode] = useState("");

  if (!bag.length) {
    return (
      <EmptyState
        title="Your bag is empty"
        message="Explore IYAL CLOTHING and BLOOMS FASHION HAVEN to add pieces."
      />
    );
  }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 28 }}>Shopping Bag</h1>
      <div className="split-layout">
        <div>
          {bag.map((item, idx) => (
            <div className="bag-row" key={`${item.productId}-${item.size}-${item.color}`}>
              <img src={productPlaceholder(item.brandId, item.name)} alt={item.name} />
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <span className="product-brand-eyebrow" data-brand={item.brandId}>
                  {brands[item.brandId].name}
                </span>
                <h3>{item.name}</h3>
                <p className="muted">{item.color} / {item.size}</p>
                <div className="qty-box" style={{ marginTop: 6 }}>
                  <button aria-label="Decrease" onClick={() => updateQty(idx, item.qty - 1)}>
                    <Minus size={14} />
                  </button>
                  <span>{item.qty}</span>
                  <button aria-label="Increase" onClick={() => updateQty(idx, item.qty + 1)}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div style={{ display: "grid", justifyItems: "end", alignContent: "space-between" }}>
                <strong>{formatPaiseINR(item.unitPricePaise * item.qty)}</strong>
                <button className="icon-btn" aria-label="Remove item" onClick={() => removeFromBag(idx)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="summary-box">
          <h3>Order Summary</h3>
          <form
            className="coupon-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (coupon) removeCoupon();
              else applyCoupon(code);
            }}
          >
            <input
              className="input"
              aria-label="Coupon code"
              placeholder="Try STYLE10"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button className="btn outline" type="submit">
              {coupon ? "Remove" : "Apply"}
            </button>
          </form>
          <div className="summary-line">
            <span className="muted">Subtotal</span>
            <span>{formatPaiseINR(totals.subtotalPaise)}</span>
          </div>
          <div className="summary-line">
            <span className="muted">Shipping</span>
            <span>{totals.shippingPaise ? formatPaiseINR(totals.shippingPaise) : "Free"}</span>
          </div>
          {totals.discountPaise > 0 && (
            <div className="summary-line">
              <span className="muted">Discount ({coupon})</span>
              <span>−{formatPaiseINR(totals.discountPaise)}</span>
            </div>
          )}
          <div className="summary-line summary-total">
            <span>Total</span>
            <span>{formatPaiseINR(totals.totalPaise)}</span>
          </div>
          <Link to="/checkout" className="btn full">
            Proceed to Checkout
          </Link>
          <p className="muted" style={{ fontSize: 12 }}>
            Demo totals in placeholder mode. Server-verified pricing runs via Workers API on checkout.
          </p>
        </div>
      </div>
    </section>
  );
}

export function CheckoutPage() {
  const { bag, totals, placeDemoOrder } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pin: "",
  });
  const [method, setMethod] = useState("PayU Sandbox (UPI / Card / Net Banking)");
  const [err, setErr] = useState("");

  if (!bag.length) {
    return <EmptyState title="Nothing to check out" ctaTo="/shop" />;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErr("Enter recipient name.");
    if (!form.email.includes("@")) return setErr("Enter a valid email address.");
    if (!/^(\+91 ?)?[6-9]\d{9}$/.test(form.phone.trim()))
      return setErr("Enter a valid 10-digit Indian mobile number.");
    if (form.line1.trim().length < 5) return setErr("Enter street address.");
    if (!/^[1-9]\d{5}$/.test(form.pin.trim())) return setErr("Enter a valid 6-digit PIN code.");
    setErr("");
    const order = placeDemoOrder({ ...form, id: "tmp" }, method);
    navigate(`/orders/${order.ref}/confirmed`);
  }

  return (
    <section className="section">
      <h1 style={{ marginBottom: 8 }}>Checkout</h1>
      <p className="muted" style={{ marginBottom: 28 }}>
        Sandbox preview only. No real payment is charged. PayU live credentials are PENDING / TBD.
      </p>
      <div className="split-layout">
        <form className="form-stack" onSubmit={submit} noValidate>
          {(
            [
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Mobile number", "tel"],
              ["line1", "Street address", "text"],
              ["city", "City", "text"],
              ["state", "State", "text"],
              ["pin", "PIN code", "text"],
            ] as const
          ).map(([key, label, type]) => (
            <label className="field" key={key}>
              {label}
              <input
                className="input"
                type={type}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <h3 style={{ marginTop: 8 }}>Payment Method</h3>
          {[
            "PayU Sandbox (UPI / Card / Net Banking)",
            "Cash on Delivery (Pending Policy)",
          ].map((m) => (
            <label className={`radio-card ${method === m ? "active" : ""}`} key={m}>
              <input
                type="radio"
                name="payment"
                checked={method === m}
                onChange={() => setMethod(m)}
              />
              {m}
            </label>
          ))}
          {err && <p className="field-err">{err}</p>}
          <button className="btn full" type="submit">
            Place Demo Order ({formatPaiseINR(totals.totalPaise)})
          </button>
        </form>

        <div className="summary-box">
          <h3>Items ({bag.reduce((s, i) => s + i.qty, 0)})</h3>
          {bag.map((it) => (
            <div className="summary-line" key={`${it.productId}-${it.size}-${it.color}`}>
              <span>
                {it.name} ({it.size}) × {it.qty}
              </span>
              <span>{formatPaiseINR(it.unitPricePaise * it.qty)}</span>
            </div>
          ))}
          <div className="summary-line summary-total">
            <span>Total</span>
            <span>{formatPaiseINR(totals.totalPaise)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PaymentProcessingPage() {
  return (
    <section className="narrow" style={{ textAlign: "center" }}>
      <h1>Verifying Payment</h1>
      <p className="muted">
        In production, the backend verifies the PayU SHA-512 hash and webhook status before confirming an order.
      </p>
      <Link to="/orders" className="btn">
        View Orders
      </Link>
    </section>
  );
}
