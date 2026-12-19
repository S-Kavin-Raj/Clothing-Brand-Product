import { CheckCircle2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { formatPaiseINR } from "@ds/types";
import { EmptyState } from "../components/Overlays";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../store";

export function WishlistPage() {
  const { wishlist, products } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));
  if (!saved.length) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        message="Tap the heart icon on any piece to save it for later."
      />
    );
  }
  return (
    <section className="section">
      <div className="section-head">
        <h1>Wishlist</h1>
        <span className="muted">{saved.length} saved</span>
      </div>
      <div className="product-grid">
        {saved.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function OrdersPage() {
  const { orders } = useStore();
  if (!orders.length) {
    return (
      <EmptyState
        title="No orders yet"
        message="Demo orders placed on this device will appear here."
      />
    );
  }
  return (
    <section className="section">
      <h1 style={{ marginBottom: 24 }}>Order History</h1>
      <div className="form-stack">
        {orders.map((o) => (
          <Link
            key={o.ref}
            to={`/orders/${o.ref}`}
            className="summary-box"
            style={{ background: "var(--white)", border: "1px solid var(--line)" }}
          >
            <div className="summary-line">
              <strong>#{o.ref}</strong>
              <span className="placeholder-pill">{o.status.replaceAll("_", " ")}</span>
            </div>
            <div className="summary-line muted">
              <span>{o.createdAt} · {o.items.length} item(s)</span>
              <span>{formatPaiseINR(o.totalPaise)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function OrderDetailPage({ confirmed = false }: { confirmed?: boolean }) {
  const { ref = "" } = useParams();
  const { orders, cancelDemoOrder, requestReturn } = useStore();
  const order = orders.find((o) => o.ref === ref);
  if (!order) return <EmptyState title="Order not found" ctaTo="/orders" ctaLabel="View Orders" />;

  const steps = ["confirmed", "packed", "shipped", "delivered"];
  const currentIdx = steps.indexOf(order.status);

  return (
    <section className="narrow">
      {confirmed && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--success)" }}>
          <CheckCircle2 size={26} />
          <span>Demo order recorded</span>
        </div>
      )}
      <h1>Order #{order.ref}</h1>
      <p className="muted">
        {order.createdAt} · {order.paymentMethod} · Payment verified:{" "}
        <strong>{order.paymentVerified ? "Yes" : "No (Sandbox/Demo)"}</strong>
      </p>

      <div className="timeline">
        {steps.map((s, idx) => (
          <div key={s} className={`timeline-step ${currentIdx >= idx ? "done" : ""}`}>
            <strong style={{ textTransform: "capitalize" }}>{s}</strong>
          </div>
        ))}
      </div>

      <div className="summary-box">
        {order.items.map((it) => (
          <div className="summary-line" key={`${it.productId}-${it.size}-${it.color}`}>
            <span>{it.name} ({it.size}) × {it.qty}</span>
            <span>{formatPaiseINR(it.unitPricePaise * it.qty)}</span>
          </div>
        ))}
        <div className="summary-line summary-total">
          <span>Total</span>
          <span>{formatPaiseINR(order.totalPaise)}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {order.status === "confirmed" && (
          <button className="btn outline" onClick={() => cancelDemoOrder(order.ref)}>
            Cancel Demo Order
          </button>
        )}
        {order.status === "delivered" && (
          <button className="btn outline" onClick={() => requestReturn(order.ref)}>
            Request Return
          </button>
        )}
        <Link to="/shop" className="btn">Continue Shopping</Link>
      </div>
    </section>
  );
}
