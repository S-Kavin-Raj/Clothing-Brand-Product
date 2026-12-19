import { useParams } from "react-router-dom";
import { EmptyState } from "../components/Overlays";
import { useStore } from "../store";

const policyContent: Record<string, { title: string; body: string }> = {
  shipping: {
    title: "Shipping Policy",
    body: "PENDING / TBD — Final shipping rates, free-shipping thresholds, and delivery timelines will be updated before launch.",
  },
  returns: {
    title: "Returns & Refunds",
    body: "PENDING / TBD — Final return windows, exchange rules, and refund processing timelines will be updated before launch.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "PENDING / TBD — Final legal privacy policy covering user accounts, sessions, and PayU payments will be published before launch.",
  },
  terms: {
    title: "Terms & Conditions",
    body: "PENDING / TBD — Final terms and conditions for FASHION HAVEN, IYAL CLOTHING, and BLOOMS FASHION HAVEN will be published before launch.",
  },
};

export function AboutPage() {
  return (
    <section className="narrow">
      <span className="placeholder-pill">Placeholder Copy · Final Brand Story TBD</span>
      <h1>About Us</h1>
      <p className="muted">
        <strong>IYAL CLOTHING</strong> — NATURALLY YOU. Warm earthy tones, minimal silhouettes, and calm everyday design.
      </p>
      <p className="muted">
        <strong>BLOOMS FASHION HAVEN</strong> — Every Style Blooms. Every Individual Shines. Refined, contemporary lifestyle essentials with understated elegance.
      </p>
    </section>
  );
}

export function ContactPage() {
  const { toast } = useStore();
  return (
    <section className="narrow">
      <span className="placeholder-pill">Contact Details PENDING / TBD</span>
      <h1>Contact &amp; Support</h1>
      <p className="muted">
        Official email, phone number, and business address are marked PENDING / TBD and have not been invented.
      </p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          toast("Support form preview — backend delivery not yet connected");
        }}
      >
        <label className="field">
          Name
          <input className="input" required />
        </label>
        <label className="field">
          Email
          <input className="input" type="email" required />
        </label>
        <label className="field">
          Message
          <textarea className="input" rows={4} style={{ paddingBlock: 12 }} required />
        </label>
        <button className="btn" type="submit">Send Message</button>
      </form>
    </section>
  );
}

export function PolicyPage() {
  const { policy = "" } = useParams();
  const entry = policyContent[policy];
  if (!entry) return <EmptyState title="Page not found" ctaTo="/" ctaLabel="Go Home" />;
  return (
    <section className="narrow">
      <h1>{entry.title}</h1>
      <p className="muted">{entry.body}</p>
    </section>
  );
}
