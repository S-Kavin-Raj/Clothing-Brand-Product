import { useState } from "react";
import { useParams } from "react-router-dom";
import { brands } from "@ds/brands";
import { categories, sizes, swatchHex } from "@ds/catalog";
import { EmptyState } from "../components/Overlays";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../store";

export function CatalogPage({ isSearch = false }: { isSearch?: boolean }) {
  const { category = "", slug = "" } = useParams();
  const { products } = useStore();
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [sort, setSort] = useState("newest");

  const heading = isSearch
    ? "Search"
    : slug
      ? slug.replaceAll("-", " ")
      : category
        ? category.replaceAll("-", " ")
        : "All Products";

  let filtered = products.filter((p) => {
    const matchesRouteCat =
      !category || p.category.toLowerCase().replaceAll(" ", "-") === category;
    const matchesRouteSlug =
      !slug ||
      (slug === "new-arrivals"
        ? p.isNew
        : slug === "best-sellers"
          ? p.isBestSeller
          : p.collection.toLowerCase().replaceAll(" ", "-") === slug);
    const matchesBrand = !brandFilter || p.brandId === brandFilter;
    const matchesCat = !catFilter || p.category === catFilter;
    const matchesSize = !sizeFilter || p.sizes.includes(sizeFilter);
    const matchesColor = !colorFilter || p.colors.includes(colorFilter);
    const matchesQuery =
      !query.trim() ||
      `${p.name} ${brands[p.brandId].name} ${p.category} ${p.collection}`
        .toLowerCase()
        .includes(query.trim().toLowerCase());
    return (
      matchesRouteCat &&
      matchesRouteSlug &&
      matchesBrand &&
      matchesCat &&
      matchesSize &&
      matchesColor &&
      matchesQuery
    );
  });

  if (sort === "price_asc") {
    filtered = [...filtered].sort((a, b) => a.pricePaise - b.pricePaise);
  } else if (sort === "price_desc") {
    filtered = [...filtered].sort((a, b) => b.pricePaise - a.pricePaise);
  }

  return (
    <section className="section">
      <div className="section-head" style={{ flexWrap: "wrap" }}>
        <h1 style={{ textTransform: "capitalize" }}>{heading}</h1>
        <span className="muted">{filtered.length} pieces (placeholder catalog)</span>
      </div>

      <div className="filters-bar">
        <input
          className="input"
          type="search"
          aria-label="Search products"
          placeholder="Search products, brands or categories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="select"
          aria-label="Filter by brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
        >
          <option value="">All Brands</option>
          <option value="iyal">IYAL CLOTHING</option>
          <option value="blooms">BLOOMS FASHION HAVEN</option>
        </select>
        <select
          className="select"
          aria-label="Filter by category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Filter by size"
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value)}
        >
          <option value="">All Sizes</option>
          {sizes.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Filter by colour"
          value={colorFilter}
          onChange={(e) => setColorFilter(e.target.value)}
        >
          <option value="">All Colours</option>
          {Object.keys(swatchHex).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <button
          className="btn outline"
          onClick={() => {
            setQuery("");
            setBrandFilter("");
            setCatFilter("");
            setSizeFilter("");
            setColorFilter("");
            setSort("newest");
          }}
        >
          Reset
        </button>
      </div>

      {filtered.length ? (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching pieces"
          message="Try clearing your search or filters."
          ctaLabel="View all products"
          ctaTo="/shop"
        />
      )}
    </section>
  );
}
