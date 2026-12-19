import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store";

export function AuthPage({ mode }: { mode: "login" | "register" | "forgot" }) {
  const { setUserEmail, toast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return toast("Enter a valid email address");
    if (mode === "forgot") {
      toast("Password reset preview (requires live auth backend)");
      return;
    }
    setUserEmail(email);
    toast(mode === "login" ? "Signed in (preview mode)" : "Account created (preview mode)");
    navigate("/account");
  }

  return (
    <section className="narrow">
      <span className="placeholder-pill">UI Preview · Backend Auth Wired in Worker API</span>
      <h1>
        {mode === "login"
          ? "Sign In"
          : mode === "register"
            ? "Create Account"
            : "Reset Password"}
      </h1>
      <form className="form-stack" onSubmit={submit}>
        {mode === "register" && (
          <label className="field">
            Full Name
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        <label className="field">
          Email Address
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        {mode !== "forgot" && (
          <label className="field">
            Password
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        )}
        <button className="btn full" type="submit">
          {mode === "login" ? "Sign In" : mode === "register" ? "Register" : "Send Reset Link"}
        </button>
      </form>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {mode !== "login" && <Link to="/login" className="text-link">Back to Sign In</Link>}
        {mode !== "register" && <Link to="/register" className="text-link">Create Account</Link>}
        {mode === "login" && <Link to="/forgot-password" className="text-link">Forgot Password?</Link>}
      </div>
    </section>
  );
}

export function AccountPage() {
  const { userEmail, setUserEmail, orders, addresses } = useStore();
  return (
    <section className="section">
      <h1 style={{ marginBottom: 24 }}>My Account</h1>
      <div className="split-layout">
        <div className="summary-box">
          <h3>{userEmail || "Guest Preview"}</h3>
          <p className="muted">
            Full authentication runs through `/api/v1/auth` once `AUTH_SECRET` and D1 are provisioned.
          </p>
          {userEmail ? (
            <button className="btn outline" onClick={() => setUserEmail(null)}>
              Sign Out
            </button>
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <Link to="/login" className="btn">Sign In</Link>
              <Link to="/register" className="btn outline">Register</Link>
            </div>
          )}
        </div>
        <div className="form-stack">
          <Link to="/orders" className="summary-box" style={{ background: "var(--white)", border: "1px solid var(--line)" }}>
            <strong>Orders ({orders.length})</strong>
            <span className="muted">View history and track demo orders</span>
          </Link>
          <Link to="/account/addresses" className="summary-box" style={{ background: "var(--white)", border: "1px solid var(--line)" }}>
            <strong>Saved Addresses ({addresses.length})</strong>
            <span className="muted">Manage delivery addresses</span>
          </Link>
          <Link to="/wishlist" className="summary-box" style={{ background: "var(--white)", border: "1px solid var(--line)" }}>
            <strong>Wishlist</strong>
            <span className="muted">Saved items from both brands</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AddressesPage() {
  const { addresses, deleteAddress } = useStore();
  return (
    <section className="narrow">
      <h1>Saved Addresses</h1>
      {!addresses.length ? (
        <p className="muted">No saved addresses yet. Addresses entered during checkout appear here.</p>
      ) : (
        addresses.map((a) => (
          <div className="summary-box" key={a.id}>
            <strong>{a.name}</strong>
            <p className="muted">{a.line1}, {a.city}, {a.state} — {a.pin}</p>
            <p className="muted">{a.phone} · {a.email}</p>
            <button className="btn outline" onClick={() => deleteAddress(a.id)}>Remove</button>
          </div>
        ))
      )}
    </section>
  );
}
