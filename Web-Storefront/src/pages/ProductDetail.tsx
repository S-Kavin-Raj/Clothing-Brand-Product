import { useEffect, useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { brands } from "@ds/brands";
import { swatchHex } from "@ds/catalog";
import { productPlaceholder } from "@ds/placeholder";
import { formatPaiseINR } from "@ds/types";
import { EmptyState } from "../components/Overlays";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../store";

export function ProductDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { products, addToBag, wishlist, toggleWishlist, setSizeGuideOpen } = useStore();
  const product = products.find((p) => p.id === id);

  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (product) {
      setSize("");
      setColor(product.colors[0] || "");
      setQty(1);
      setErr("");
    }
  }, [product]);

  if (!product) return <EmptyState title="Product not found" ctaTo="/shop" />;

  const brand = brands[product.brandId];
  const saved = wishlist.includes(product.id);
  const related = products
    .filter((p) => p.brandId === product.brandId && p.id !== product.id)
    .slice(0, 4);

  function handleAdd(buyNow: boolean) {
    if (!product) return;
    if (!size) return setErr("Please select a size.");
    addToBag({
      productId: product.id,
      brandId: product.brandId,
      name: product.name,
      size,
      color,
      qty,
      unitPricePaise: product.pricePaise,
    });
    navigate(buyNow ? "/checkout" : "/bag");
  }

  return (
    <section className="section" data-brand={product.brandId}>
      <div className="pdp-grid">
        <div className="pdp-gallery">
          <img
            src={productPlaceholder(product.brandId, product.name, `${color.toUpperCase()} · 3:4`)}
            alt={product.name}
          />
        </div>

        <div className="pdp-info">
          <Link to={`/brands/${product.brandId}`} className="product-brand-eyebrow">
            {brand.name} — {brand.tagline}
          </Link>
          <div className="summary-line" style={{ alignItems: "start" }}>
            <h1>{product.name}</h1>
            <button
              className="icon-btn"
              aria-label="Toggle wishlist"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart size={20} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
          <p style={{ fontSize: 18, fontWeight: 550 }}>
            {formatPaiseINR(product.pricePaise)}{" "}
            <span className="placeholder-pill">Placeholder Price</span>
          </p>
          <p className="muted">{product.description}</p>

          <div>
            <p className="muted" style={{ marginBottom: 8 }}>Colour: {color}</p>
            <div className="swatches">
              {product.colors.map((c) => (
                <button
                  key={c}
                  className={`swatch-btn ${color === c ? "active" : ""}`}
                  aria-label={c}
                  onClick={() => setColor(c)}
                >
                  <i className="swatch-dot" style={{ background: swatchHex[c] || "#ccc", width: 24, height: 24 }} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="summary-line" style={{ marginBottom: 8 }}>
              <span className="muted">Select size</span>
              <button className="text-link" style={{ fontSize: 11 }} onClick={() => setSizeGuideOpen(true)}>
                Size guide
              </button>
            </div>
            <div className="size-row">
              {product.sizes.map((s) => (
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

          <div className="qty-box">
            <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus size={15} />
            </button>
            <span>{qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>
              <Plus size={15} />
            </button>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            <button className="btn full" disabled={!product.inStock} onClick={() => handleAdd(false)}>
              {product.inStock ? "Add to Bag" : "Sold Out"}
            </button>
            <button className="btn outline full" disabled={!product.inStock} onClick={() => handleAdd(true)}>
              Buy Now
            </button>
          </div>

          <details className="accordion">
            <summary>Fabric &amp; Specifications</summary>
            <p>{product.fabricNote}. SKU Prefix: {product.skuPrefix}.</p>
          </details>
          <details className="accordion">
            <summary>Shipping &amp; Returns</summary>
            <p>Final shipping, delivery timelines, and return policies are PENDING / TBD.</p>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 64 }}>
          <div className="section-head">
            <h2>More from {brand.name}</h2>
          </div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
