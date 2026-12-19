import { Link, useParams } from "react-router-dom";
import { brands, isBrandKey } from "@ds/brands";
import { brandHeroPlaceholder } from "@ds/placeholder";
import { EmptyState } from "../components/Overlays";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../store";

export function BrandHubPage() {
  const { brand = "" } = useParams();
  const { products } = useStore();
  if (!isBrandKey(brand)) {
    return <EmptyState title="Brand not found" ctaTo="/shop" />;
  }
  const info = brands[brand];
  const items = products.filter((p) => p.brandId === brand);

  return (
    <div data-brand={brand}>
      <section className="brand-hub-banner">
        <img src={brandHeroPlaceholder(brand)} alt={info.name} />
        <div className="brand-hub-copy">
          <span className="eyebrow">{info.tagline}</span>
          <h1>{info.name}</h1>
          <p className="muted" style={{ maxWidth: 480 }}>{info.description}</p>
          <span className="placeholder-pill">Placeholder Catalog · Final SKUs TBD</span>
          <Link to="/shop" className="text-link">
            Browse both brands
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{info.name} Collection</h2>
          <span className="muted">{items.length} pieces</span>
        </div>
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
