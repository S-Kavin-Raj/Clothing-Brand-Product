import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { brandKeys, brands } from "@ds/brands";
import { categories } from "@ds/catalog";
import {
  brandHeroPlaceholder,
  campaignPlaceholder,
  productPlaceholder,
} from "@ds/placeholder";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../store";

export function HomePage() {
  const { products } = useStore();
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <>
      <h1 className="sr-only">FASHION HAVEN — IYAL CLOTHING &amp; BLOOMS FASHION HAVEN</h1>

      {/* Equal 50/50 Dual-Brand Hero */}
      <section className="split-hero" aria-label="Featured brands">
        {brandKeys.map((key) => {
          const b = brands[key];
          return (
            <Link
              key={key}
              to={`/brands/${key}`}
              className="hero-panel"
              data-brand={key}
            >
              <img src={brandHeroPlaceholder(key)} alt={b.name} />
              <div className="hero-panel-copy">
                <h2>{b.name}</h2>
                <p>{b.tagline}</p>
                <span className="btn white">
                  Shop {key === "iyal" ? "IYAL" : "BLOOMS"} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* New Arrivals */}
      <section className="section">
        <div className="section-head">
          <h2>New Arrivals</h2>
          <Link to="/collections/new-arrivals" className="text-link">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="product-grid">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Editorial Campaign Banner */}
      <section style={{ position: "relative" }}>
        <img
          src={campaignPlaceholder("EVERYDAY ESSENTIALS", "TWO BRANDS · ONE WARDROBE")}
          alt="Everyday essentials campaign placeholder"
          style={{ maxHeight: 520 }}
        />
      </section>

      {/* Shop by Category */}
      <section className="section">
        <div className="section-head">
          <h2>Shop by Category</h2>
          <Link to="/shop" className="text-link">
            All products <ArrowRight size={14} />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((cat, idx) => (
            <Link
              key={cat}
              to={`/shop/${cat.toLowerCase().replaceAll(" ", "-")}`}
              className="category-tile"
            >
              <img
                src={productPlaceholder(idx % 2 === 0 ? "iyal" : "blooms", cat, "CATEGORY")}
                alt={cat}
              />
              <span>{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2>Best Sellers</h2>
          <Link to="/collections/best-sellers" className="text-link">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="product-grid">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Dual Brand Story */}
      <section className="editorial-band">
        <span className="placeholder-pill">Placeholder Copy · Final Story TBD</span>
        <h2>Two collections, one timeless wardrobe.</h2>
        <p>
          <strong>IYAL CLOTHING</strong> brings calm silhouettes and warm earthy tones.{" "}
          <strong>BLOOMS FASHION HAVEN</strong> pairs refined elegance with contemporary everyday lines.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link to="/brands/iyal" className="btn" data-brand="iyal">
            Explore IYAL CLOTHING
          </Link>
          <Link to="/brands/blooms" className="btn" data-brand="blooms">
            Explore BLOOMS FASHION HAVEN
          </Link>
        </div>
      </section>
    </>
  );
}
