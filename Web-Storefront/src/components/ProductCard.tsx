import { Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { brands } from "@ds/brands";
import { swatchHex } from "@ds/catalog";
import { productPlaceholder } from "@ds/placeholder";
import { formatPaiseINR, ProductRecord } from "@ds/types";
import { useStore } from "../store";

export function ProductCard({ product }: { product: ProductRecord }) {
  const { wishlist, toggleWishlist, setQuickProduct } = useStore();
  const saved = wishlist.includes(product.id);
  const brand = brands[product.brandId];

  return (
    <article className="product-card" data-brand={product.brandId}>
      <div className="product-media">
        <Link to={`/product/${product.id}`}>
          <img
            src={productPlaceholder(product.brandId, product.category)}
            alt={`${brand.name} — ${product.name}`}
          />
        </Link>
        {product.isNew && <span className="product-tag">New</span>}
        <button
          className="wish-btn"
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={saved}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <Link to={`/brands/${product.brandId}`} className="product-brand-eyebrow">
        {brand.name}
      </Link>
      <Link to={`/product/${product.id}`}>
        <h3>{product.name}</h3>
      </Link>
      <span className="muted">
        {formatPaiseINR(product.pricePaise)}{" "}
        <small style={{ fontSize: 10 }}>(demo)</small>
      </span>
      <div className="swatches" aria-label="Available colours">
        {product.colors.map((c) => (
          <i
            key={c}
            className="swatch-dot"
            title={c}
            style={{ background: swatchHex[c] || "#ccc" }}
          />
        ))}
      </div>
      <button
        className="quick-add-btn"
        disabled={!product.inStock}
        onClick={() => setQuickProduct(product)}
      >
        {product.inStock ? (
          <>
            <Plus size={14} /> Quick Add
          </>
        ) : (
          "Sold Out"
        )}
      </button>
    </article>
  );
}
