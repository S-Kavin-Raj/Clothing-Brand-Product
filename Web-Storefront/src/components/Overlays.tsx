import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { brands } from "@ds/brands";
import { swatchHex } from "@ds/catalog";
import { formatPaiseINR } from "@ds/types";
import { useStore } from "../store";

export function QuickAddModal() {
  const { quickProduct, setQuickProduct, addToBag, setSizeGuideOpen } = useStore();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (quickProduct) {
      setSize("");
      setColor(quickProduct.colors[0] || "");
      setErr("");
    }
  }, [quickProduct]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setQuickProduct(null);
        setSizeGuideOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setQuickProduct, setSizeGuideOpen]);

  if (!quickProduct) return null;

  return (
    <div className="modal-backdrop" onClick={() => setQuickProduct(null)}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Quick Add"
        data-brand={quickProduct.brandId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="summary-line" style={{ alignItems: "center" }}>
          <span className="product-brand-eyebrow">
            {brands[quickProduct.brandId].name}
          </span>
          <button
            className="icon-btn"
            aria-label="Close"
            onClick={() => setQuickProduct(null)}
          >
            <X size={20} />
          </button>
        </div>
        <h3>{quickProduct.name}</h3>
        <p className="muted">{formatPaiseINR(quickProduct.pricePaise)} (placeholder)</p>
        <div>
          <p className="muted" style={{ marginBottom: 8 }}>Colour: {color}</p>
          <div className="swatches">
            {quickProduct.colors.map((c) => (
              <button
                key={c}
                className={`swatch-btn ${color === c ? "active" : ""}`}
                aria-label={c}
                onClick={() => setColor(c)}
              >
                <i className="swatch-dot" style={{ background: swatchHex[c] || "#ccc", width: 22, height: 22 }} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="summary-line" style={{ marginBottom: 8 }}>
            <span className="muted">Select size</span>
            <button
              className="text-link"
              style={{ fontSize: 10 }}
              onClick={() => setSizeGuideOpen(true)}
            >
              Size guide
            </button>
          </div>
          <div className="size-row">
            {quickProduct.sizes.map((s) => (
              <button
                key={s}
                className={`size-btn ${size === s ? "active" : ""}`}
                onClick={() => { setSize(s); setErr(""); }}
              >
                {s}
              </button>
            ))}
          </div>
          {err && <p className="field-err" style={{ marginTop: 6 }}>{err}</p>}
        </div>
        <button
          className="btn full"
          onClick={() => {
            if (!size) return setErr("Please select a size.");
            addToBag({
              productId: quickProduct.id,
              brandId: quickProduct.brandId,
              name: quickProduct.name,
              size,
              color,
              qty: 1,
              unitPricePaise: quickProduct.pricePaise,
            });
            setQuickProduct(null);
          }}
        >
          Add to Bag
        </button>
        <Link
          to={`/product/${quickProduct.id}`}
          className="text-link"
          style={{ justifySelf: "center" }}
          onClick={() => setQuickProduct(null)}
        >
          View full details
        </Link>
      </div>
    </div>
  );
}

export function SizeGuideModal() {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();
  if (!sizeGuideOpen) return null;
  return (
    <div className="modal-backdrop" onClick={() => setSizeGuideOpen(false)}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Size Guide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="summary-line" style={{ alignItems: "center" }}>
          <h3>Size Guide</h3>
          <button className="icon-btn" aria-label="Close" onClick={() => setSizeGuideOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <p className="muted">
          Exact garment measurements (chest, length, shoulder) are currently{" "}
          <strong>PENDING / TBD</strong>. Please confirm final size charts before launch.
        </p>
        <button className="btn outline full" onClick={() => setSizeGuideOpen(false)}>
          Close
        </button>
      </div>
    </div>
  );
}

export function Toast() {
  const { notice } = useStore();
  if (!notice) return null;
  return (
    <div className="toast" role="status">
      {notice}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  ctaLabel = "Continue Shopping",
  ctaTo = "/shop",
}: {
  title: string;
  message?: string;
  ctaLabel?: string;
  ctaTo?: string;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      {message && <p className="muted">{message}</p>}
      <Link to={ctaTo} className="btn">
        {ctaLabel}
      </Link>
    </div>
  );
}
