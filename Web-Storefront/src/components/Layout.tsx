import { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { collections } from "@ds/catalog";
import { useStore } from "../store";

const promos = [
  "IYAL CLOTHING & BLOOMS FASHION HAVEN — Unified Preview Storefront",
  "Placeholder catalog — Final assets, SKUs & pricing TBD",
  "Demo coupon code: STYLE10 (10% off sample bag)",
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { bag, wishlist } = useStore();
  const [promoIdx, setPromoIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const bagCount = bag.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <div className="announcement">
        <button
          aria-label="Previous announcement"
          onClick={() => setPromoIdx((p) => (p + promos.length - 1) % promos.length)}
        >
          <ChevronLeft size={14} />
        </button>
        <span>{promos[promoIdx]}</span>
        <button
          aria-label="Next announcement"
          onClick={() => setPromoIdx((p) => (p + 1) % promos.length)}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <header className="site-header">
        <button
          className="icon-btn mobile-menu-btn"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={22} />
        </button>

        <Link to="/" className="brand-wordmark platform-mark" aria-label="FASHION HAVEN">
          FASHION HAVEN
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/brands/iyal">IYAL</NavLink>
          <NavLink to="/brands/blooms">BLOOMS</NavLink>
          <div className="nav-dropdown">
            <button
              className="nav-drop-btn"
              aria-expanded={dropOpen}
              onClick={() => setDropOpen((o) => !o)}
            >
              Collections <ChevronDown size={14} />
            </button>
            {dropOpen && (
              <div className="nav-dropdown-menu" onClick={() => setDropOpen(false)}>
                <Link to="/brands/iyal">IYAL CLOTHING</Link>
                <Link to="/brands/blooms">BLOOMS FASHION HAVEN</Link>
                {collections.map((c) => (
                  <Link
                    key={c}
                    to={`/collections/${c.toLowerCase().replaceAll(" ", "-")}`}
                  >
                    {c}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <NavLink to="/about">About</NavLink>
        </nav>

        <div className="header-tools">
          <Link to="/search" className="icon-btn" aria-label="Search">
            <Search size={20} />
          </Link>
          <Link to="/account" className="icon-btn header-account-link" aria-label="Account">
            <UserRound size={20} />
          </Link>
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <Heart size={20} />
            {wishlist.length > 0 && <b className="badge-count">{wishlist.length}</b>}
          </Link>
          <Link to="/bag" className="icon-btn" aria-label="Shopping bag">
            <ShoppingBag size={20} />
            {bagCount > 0 && <b className="badge-count">{bagCount}</b>}
          </Link>
        </div>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="summary-line" style={{ alignItems: "center", marginBottom: 8 }}>
              <strong>Menu</strong>
              <button className="icon-btn" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {[
              ["Home", "/"],
              ["Shop All", "/shop"],
              ["IYAL CLOTHING", "/brands/iyal"],
              ["BLOOMS FASHION HAVEN", "/brands/blooms"],
              ["New Arrivals", "/collections/new-arrivals"],
              ["Best Sellers", "/collections/best-sellers"],
              ["About Us", "/about"],
              ["Contact", "/contact"],
              ["My Account", "/account"],
              ["Orders", "/orders"],
            ].map(([label, to]) => (
              <Link key={to} to={to} onClick={() => setDrawerOpen(false)}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-col">
          <Link to="/" className="brand-wordmark platform-mark" aria-label="FASHION HAVEN">
          FASHION HAVEN
        </Link>
          <p style={{ color: "rgba(255,255,255,0.72)", maxWidth: 320, marginTop: 8 }}>
            Two distinct fashion brands on one unified, minimal commerce platform.
          </p>
        </div>
        <div className="footer-col">
          <b>Shop</b>
          <Link to="/brands/iyal">IYAL CLOTHING</Link>
          <Link to="/brands/blooms">BLOOMS FASHION HAVEN</Link>
          <Link to="/shop">All Products</Link>
          <Link to="/collections/new-arrivals">New Arrivals</Link>
        </div>
        <div className="footer-col">
          <b>Account</b>
          <Link to="/account">My Account</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/bag">Shopping Bag</Link>
        </div>
        <div className="footer-col">
          <b>Information</b>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact (TBD)</Link>
          <Link to="/info/shipping">Shipping Policy</Link>
          <Link to="/info/returns">Returns &amp; Refunds</Link>
          <Link to="/info/privacy">Privacy Policy</Link>
          <Link to="/info/terms">Terms &amp; Conditions</Link>
        </div>
        <div className="footer-bottom">
          <span>© 2026 IYAL CLOTHING &amp; BLOOMS FASHION HAVEN</span>
          <span>Preview UI · Placeholder catalog &amp; demo checkout</span>
        </div>
      </footer>

      <nav className="bottom-tabs" aria-label="Mobile navigation">
        <NavLink end to="/">
          <Home size={18} />
          Home
        </NavLink>
        <NavLink to="/shop">
          <LayoutGrid size={18} />
          Shop
        </NavLink>
        <NavLink to="/wishlist">
          <Heart size={18} />
          Wishlist
        </NavLink>
        <NavLink to="/bag">
          <ShoppingBag size={18} />
          Bag{bagCount > 0 ? ` (${bagCount})` : ""}
        </NavLink>
        <NavLink to="/account">
          <UserRound size={18} />
          Profile
        </NavLink>
      </nav>
    </>
  );
}
