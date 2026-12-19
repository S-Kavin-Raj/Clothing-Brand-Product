import { useState } from "react";
import {
  LayoutDashboard,
  Tag,
  Package,
  Layers,
  ShoppingCart,
  Percent,
  Users,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { brands, brandKeys } from "@ds/brands";
import { placeholderProducts, collections } from "@ds/catalog";
import { formatPaiseINR } from "@ds/types";

type Tab =
  | "Overview"
  | "Brands"
  | "Products"
  | "Collections"
  | "Orders"
  | "Coupons"
  | "Customers"
  | "Audit Log";

const tabs: Array<{ id: Tab; icon: typeof LayoutDashboard }> = [
  { id: "Overview", icon: LayoutDashboard },
  { id: "Brands", icon: Tag },
  { id: "Products", icon: Package },
  { id: "Collections", icon: Layers },
  { id: "Orders", icon: ShoppingCart },
  { id: "Coupons", icon: Percent },
  { id: "Customers", icon: Users },
  { id: "Audit Log", icon: ShieldCheck },
];

export function App() {
  const [signedIn, setSignedIn] = useState(true);
  const [tab, setTab] = useState<Tab>("Overview");
  const [products, setProducts] = useState(placeholderProducts);

  if (!signedIn) {
    return (
      <div className="login-wrap">
        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault();
            setSignedIn(true);
          }}
        >
          <span className="pill">RBAC via /api/v1/admin/*</span>
          <h1>Admin Sign In</h1>
          <input className="input" type="email" placeholder="Admin email" required />
          <input className="input" type="password" placeholder="Password" required />
          <button className="btn" type="submit">Enter Preview Dashboard</button>
        </form>
      </div>
    );
  }

  const iyalCount = products.filter((p) => p.brandId === "iyal").length;
  const bloomsCount = products.filter((p) => p.brandId === "blooms").length;
  const lowStock = products.filter((p) => p.stockQty <= 12).length;

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-title">FASHION HAVEN</div>
        <div className="sidebar-sub">Admin Dashboard</div>
        {tabs.map(({ id, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            <Icon size={16} />
            {id}
          </button>
        ))}
        <button
          className="nav-item"
          style={{ marginTop: "auto" }}
          onClick={() => setSignedIn(false)}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </aside>

      <main className="content">
        <div className="topbar">
          <div>
            <h1>{tab}</h1>
            <p style={{ color: "var(--muted)" }}>
              Unified management for IYAL CLOTHING &amp; BLOOMS FASHION HAVEN
            </p>
          </div>
          <span className="pill">Preview UI · Placeholder Data</span>
        </div>

        {tab === "Overview" && (
          <>
            <div className="kpi-grid">
              <div className="card">
                <span style={{ color: "var(--muted)" }}>Total Products</span>
                <div className="kpi-value">{products.length}</div>
              </div>
              <div className="card">
                <span style={{ color: "var(--muted)" }}>IYAL CLOTHING SKUs</span>
                <div className="kpi-value" style={{ color: "var(--iyal)" }}>{iyalCount}</div>
              </div>
              <div className="card">
                <span style={{ color: "var(--muted)" }}>BLOOMS FASHION HAVEN SKUs</span>
                <div className="kpi-value" style={{ color: "var(--blooms)" }}>{bloomsCount}</div>
              </div>
              <div className="card">
                <span style={{ color: "var(--muted)" }}>Low Stock Alerts</span>
                <div className="kpi-value">{lowStock}</div>
              </div>
            </div>
            <div className="card">
              <h3>Platform Integration Status</h3>
              <p style={{ color: "var(--muted)" }}>
                Connected endpoints defined in <code>Backend-API/src/index.ts</code> (D1, R2 uploads via{" "}
                <code>/api/v1/uploads</code>, PayU sandbox webhook verification). Provision Wrangler IDs and secrets to switch from preview data to live D1.
              </p>
            </div>
          </>
        )}

        {tab === "Brands" && (
          <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {brandKeys.map((key) => {
              const b = brands[key];
              return (
                <div className="card" key={key}>
                  <h3>
                    <span className="brand-dot" style={{ background: b.primaryColor }} />
                    {b.name}
                  </h3>
                  <p><strong>Tagline:</strong> {b.tagline}</p>
                  <p style={{ color: "var(--muted)" }}>{b.description}</p>
                  <span className="pill">Logo Asset: {b.logoStatus}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === "Products" && (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Brand</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price (Placeholder)</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.skuPrefix}</td>
                    <td>
                      <span
                        className="brand-dot"
                        style={{ background: brands[p.brandId].primaryColor }}
                      />
                      {brands[p.brandId].name}
                    </td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{formatPaiseINR(p.pricePaise)}</td>
                    <td>{p.stockQty}</td>
                    <td>
                      <button
                        className="btn outline"
                        onClick={() =>
                          setProducts((prev) =>
                            prev.map((x) =>
                              x.id === p.id ? { ...x, stockQty: x.stockQty + 5, inStock: true } : x,
                            ),
                          )
                        }
                      >
                        +5 Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "Collections" && (
          <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {collections.map((c) => (
              <div className="card" key={c}>
                <h3>{c}</h3>
                <p style={{ color: "var(--muted)" }}>
                  {products.filter((p) => p.collection === c).length} placeholder items
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "Orders" && (
          <div className="card">
            <h3>Orders &amp; PayU Verification</h3>
            <p style={{ color: "var(--muted)" }}>
              No live orders yet. Live orders sync from Cloudflare D1 after PayU webhook hash verification.
            </p>
          </div>
        )}

        {tab === "Coupons" && (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr><th>Code</th><th>Type</th><th>Value</th><th>Status</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>STYLE10</strong></td>
                  <td>Percentage</td>
                  <td>10%</td>
                  <td><span className="pill">Demo Active</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {tab === "Customers" && (
          <div className="card">
            <h3>Customer Directory</h3>
            <p style={{ color: "var(--muted)" }}>
              Populated automatically from <code>users</code> table once D1 migrations and auth are live.
            </p>
          </div>
        )}

        {tab === "Audit Log" && (
          <div className="card">
            <h3>Admin Audit Log</h3>
            <p style={{ color: "var(--muted)" }}>
              Sensitive admin mutations record into <code>admin_audit_logs</code> in Cloudflare D1.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
