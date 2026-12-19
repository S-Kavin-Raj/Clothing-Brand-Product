# FASHION HAVEN — Complete E-Commerce Platform Specification

> **Status:** PHASE 5 — DESIGN REVIEW GATE (Documentation Only · No Application Code Yet)  
> **Branch:** `Testing-Branch` (uncommitted for review)  
> **Reference Direction:** Editorial, minimal fashion commerce inspired by COS, Zara, Massimo Dutti, and Uniqlo.

---

## 1. Product Overview

**FASHION HAVEN** is a unified e-commerce platform serving **two independent fashion brands** under a single shared design system, backend API, database, and checkout experience:

1. **IYAL CLOTHING** — *NATURALLY YOU.*
2. **BLOOMS FASHION HAVEN** — *"Every Style Blooms. Every Individual Shines."*

Website, Android, and iOS share the **exact same visual identity, brand representation, design tokens, functionality, and user journeys**. Only responsive dimensions, grid columns, spacing, and navigation chrome adapt per viewport.

### Platform Architecture

| Layer | Technology | Role |
|---|---|---|
| **Web Storefront** | React + TypeScript + Vite | Customer-facing responsive storefront (`apps/web/`) |
| **Mobile App** | React Native + Expo (Android & iOS) | Unified native mobile app (`apps/mobile/`) |
| **Admin Dashboard** | React + TypeScript + Vite | Catalog, inventory, order & brand management (`apps/admin/`) |
| **Design System** | Shared tokens & component spec | Single source of truth across Web, Mobile & Admin (`packages/design-system/`) |
| **Backend API** | Cloudflare Workers | REST API, auth, pricing, inventory, PayU webhooks (`services/api/`) |
| **Database** | Cloudflare D1 (SQLite) | Brands, products, variants, users, orders, addresses |
| **Image Storage** | Cloudflare R2 | High-resolution brand logos, campaign & SKU photography |
| **Web Hosting** | Cloudflare Pages | Static hosting + edge delivery for Web & Admin |
| **Payments** | PayU | Server-verified payment initiation & webhook confirmation |
| **Source Control** | GitHub | `https://github.com/S-Kavin-Raj/Clothing-Brand-Product.git` |

---

## 2. Official Brand Identity

Only these two brands exist on the platform. No legacy names (`JOTHI APPAREL`, `BLOOMS STUDIO`) or third-party demo brands may appear anywhere in production UI.

### Brand 1: IYAL CLOTHING
| Attribute | Specification |
|---|---|
| **Official Name** | `IYAL CLOTHING` |
| **Tagline** | `NATURALLY YOU.` |
| **Personality** | Natural, calm, minimal, timeless, warm, approachable |
| **Primary Accent** | Dark Brown `#3B2418` |
| **Secondary Earth** | Espresso Earth `#50392B` |
| **Supporting Neutrals** | Cream `#F8F6F1`, Beige `#D8C7AE`, White `#FFFFFF`, Black `#111111` |
| **Logo Asset** | `PENDING / TBD` (final approved SVG/PNG wordmark) |
| **Campaign & SKU Photos** | `PENDING / TBD` |

### Brand 2: BLOOMS FASHION HAVEN
| Attribute | Specification |
|---|---|
| **Official Name** | `BLOOMS FASHION HAVEN` |
| **Official Tagline** | `"Every Style Blooms. Every Individual Shines."` |
| **Personality** | Refined, contemporary, elegant, understated lifestyle |
| **Primary Accent** | Burgundy / Wine `#72253C` |
| **Deep Shade** | Deep Plum `#4A1426` |
| **Supporting Neutrals** | Cream `#F8F6F1`, Beige `#D8C7AE`, White `#FFFFFF`, Black `#111111` |
| **Logo Asset** | `PENDING / TBD` (final approved butterfly emblem + wordmark SVG/PNG) |
| **Campaign & SKU Photos** | `PENDING / TBD` |

### Brand Separation Rules
- Every product record belongs strictly to **one** `brand_id` (`iyal` or `blooms`).
- Never mix brand logos, campaign photography, or accent colors inside a brand-specific view or product card.
- Dual-brand surfaces (global header lockup, homepage split hero, footer, all-products catalog) present both brands with equal visual dignity separated by a hairline divider (`#DEDBD6`).

---

## 3. Unified Design System

### 3.1 Color Tokens (HEX)

| Token | HEX | Usage |
|---|---|---|
| `--color-ink` | `#111111` | Primary text, primary buttons, dark footer background |
| `--color-charcoal` | `#252525` | Secondary dark surfaces, announcement bar, active states |
| `--color-white` | `#FFFFFF` | Primary page canvas, header, cards |
| `--color-cream` | `#F8F6F1` | Editorial sections, newsletter band, order summary panels |
| `--color-beige` | `#D8C7AE` | Subtle accents, warm dividers, highlight states |
| `--color-line` | `#DEDBD6` | Borders, hairlines, table rules, input outlines |
| `--color-muted` | `#625D57` | Secondary body text, helper labels, metadata |
| `--color-iyal-primary` | `#3B2418` | IYAL CLOTHING primary brand accent |
| `--color-iyal-earth` | `#50392B` | IYAL CLOTHING hover/secondary accent |
| `--color-blooms-primary` | `#72253C` | BLOOMS APPAREL primary brand accent |
| `--color-blooms-deep` | `#4A1426` | BLOOMS APPAREL hover/secondary accent |
| `--color-success` | `#2E6A47` | In-stock, order confirmed, valid coupon |
| `--color-warning` | `#8F5A12` | Low stock, pending verification |
| `--color-error` | `#91372A` | Validation errors, out of stock, destructive actions |

### 3.2 Typography

- **Display / Editorial Headings:** `Playfair Display` (fallback: `Georgia, serif`)
- **UI / Body / Product Info:** `Inter` (fallback: `system-ui, sans-serif`)

| Role | Font | Size (Desktop / Mobile) | Weight | Line Height | Tracking |
|---|---|---|---:|---:|---:|
| Hero Title (`h1`) | Playfair Display | `52px` / `32px` | `400–450` | `1.12` | `-0.03em` |
| Section Heading (`h2`) | Playfair Display | `36px` / `26px` | `450` | `1.18` | `-0.025em` |
| Product / Card Title (`h3`) | Inter | `15px` / `14px` | `500` | `1.4` | `0` |
| Body Copy | Inter | `14px` / `14px` | `400` | `1.55` | `0` |
| Brand Eyebrow | Inter | `11px` / `10px` | `600` | `1.2` | `+0.12em` (uppercase) |
| Nav / Buttons / CTAs | Inter | `12px` / `12px` | `550` | `1.0` | `+0.10em` (uppercase) |
| Micro / Legal / Badges | Inter | `11px` / `10px` | `500` | `1.3` | `+0.06em` |

### 3.3 Spacing, Radii, Elevation & Media

- **Spacing Scale (px):** `4, 8, 12, 16, 24, 32, 48, 64, 96`
- **Corner Radius:** `4px` (inputs, cards, tags), `6px` (buttons, modals), `8px` (bottom sheets, drawers), `9999px` (color swatches, count badges)
- **Elevation:** Flat editorial surfaces by default with `1px solid #DEDBD6` hairlines. Floating overlays (dropdown, drawer, modal, toast) use `0 12px 32px rgba(17, 17, 17, 0.12)`.
- **Product Image Ratio:** `3:4` portrait (`object-fit: cover; object-position: top center`).
- **Minimum Touch Target:** `44px × 44px` on all platforms; primary buttons `48px–52px` tall.
- **Motion:** Subtle `180–300ms` ease-out transitions; full support for `prefers-reduced-motion`.

---

## 4. Responsive Viewports & Grid System

| Platform / Breakpoint | Reference Size | Columns | Outer Margin | Gutter | Product Grid |
|---|---|---:|---:|---:|---:|
| **Desktop** | `1440 × 900` | 12 | `80px` | `24px` | 4 columns |
| **Laptop** | `1366 × 768` | 12 | `64px` | `20px` | 4 columns |
| **Tablet** | `768 × 1024` | 8 | `32px` | `16px` | 2 columns |
| **Mobile** | `390 × 844` | 4 | `20px` | `12px` | 2 columns |
| **Small Mobile** | `360 × 800` | 4 | `16px` | `12px` | 2 columns |

---

## 5. Navigation Structure

### Website Header (Desktop `≥1024px`)
- **Top Announcement Bar:** `#252525` background, rotatable store notices (`PENDING / TBD` final copy).
- **Main Header (`80px–86px` sticky):**
  - Left: Dual Brand Lockup (`IYAL CLOTHING` | `BLOOMS APPAREL`)
  - Center: `Home` · `Shop` · `IYAL CLOTHING` · `BLOOMS APPAREL` · `Collections` (dropdown) · `About`
  - Right: `Search` · `Account` · `Wishlist` (with count badge) · `Bag` (with count badge)

### Website Mobile (`≤1023px`) & React Native App (`apps/mobile/`)
- **Top Bar:** Menu/Back · Centered Brand Lockup · Search · Bag (with badge)
- **Bottom Tab Bar (5 tabs):** `Home` · `Shop` · `Wishlist` · `Bag` · `Profile`

---

## 6. Screen Inventory

### 6.1 Website Screens (25 Screens)

| # | Route | Screen | Key Layout & Elements |
|---:|---|---|---|
| 1 | `/` | Homepage | Split dual-brand hero (IYAL / BLOOMS), New Arrivals, Editorial Campaign, Category Strip, Best Sellers, Dual Brand Story |
| 2 | `/brands/iyal` | IYAL CLOTHING Brand Hub | IYAL hero (`NATURALLY YOU.`), dark-brown accent theme, IYAL-only collections & grid |
| 3 | `/brands/blooms` | BLOOMS APPAREL Brand Hub | BLOOMS hero (`FASHION HAVEN.`), burgundy accent theme, BLOOMS-only collections & grid |
| 4 | `/shop` | All Products Catalog | Multi-brand grid, filter bar (Brand, Category, Size, Color, Price, Stock), sort selector |
| 5 | `/shop/new-arrivals` | New Arrivals | Latest releases across both brands with brand filter pills |
| 6 | `/shop/best-sellers` | Best Sellers | Featured top items with Quick Add & Wishlist |
| 7 | `/shop/:category` | Category Listing | Filtered listing (Men, Women, T-Shirts, Polos, Casual Wear) |
| 8 | `/collections/:slug` | Curated Collection | Editorial collection banner + curated product grid |
| 9 | `/product/:id` | Product Detail Page (PDP) | `3:4` gallery + zoom, brand eyebrow, price (`TBD`), color swatches, size selector, size guide modal, qty stepper, Add to Bag, Buy Now, fabric/care/delivery accordions, related items |
| 10 | `/search` | Search & Discovery | Live search input, recent searches, popular chips, instant filtered grid, empty state |
| 11 | `/wishlist` | Wishlist | Saved items grid with Quick Add & remove action, empty state |
| 12 | `/bag` | Shopping Bag | Line items with brand label, variant editor (size/color/qty), coupon input, sticky order summary |
| 13 | `/checkout` | Checkout | 2-column layout: Delivery address form + PayU payment method selector on left, sticky order summary on right |
| 14 | `/checkout/processing` | Payment Processing | Secure PayU handoff/verification loading state |
| 15 | `/orders/:ref/confirmed` | Order Confirmation | Order reference, payment status, summary, delivery estimate (`TBD`), Track Order CTA |
| 16 | `/orders/:ref` | Order Tracking | Step timeline (Confirmed → Packed → Shipped → Delivered), item list, cancel/return actions |
| 17 | `/orders` | Order History | Active & past orders list with status badges |
| 18 | `/login` | Sign In | Email/password form, show/hide toggle, Forgot Password link, Create Account CTA |
| 19 | `/register` | Create Account | Name, email, phone, password validation, terms acceptance |
| 20 | `/forgot-password` | Password Reset | Email verification / OTP reset flow |
| 21 | `/account` | Account Overview | Profile summary, saved addresses, quick links to Orders & Wishlist, sign out |
| 22 | `/account/addresses` | Saved Addresses | Add/edit/delete/set default shipping address |
| 23 | `/about` | About Us | Dual-brand philosophy (`IYAL CLOTHING` & `BLOOMS APPAREL`) |
| 24 | `/contact` | Contact & Support | Support form + verified business contact details (`PENDING / TBD`) |
| 25 | `/info/:policy` | Legal & Policies | Shipping, Returns & Refunds, Privacy Policy, Terms & Conditions (`PENDING / TBD`), plus `404` & Error states |

### 6.2 Matching Mobile Screens (React Native + Expo — Android & iOS)
Every website flow has a 1:1 native screen sharing identical branding, copy, color tokens, and states:
1. Splash Screen (Dual Brand Lockup)
2. Onboarding (Optional 2-slide brand intro)
3. Home (Split IYAL / BLOOMS hero + rails)
4. Shop / Categories & Brand Hub (IYAL / BLOOMS tabs)
5. Product Listing + Filter & Sort Bottom Sheets
6. Search (Recent + Popular + Live Results)
7. Product Detail (Swipeable `3:4` gallery, sticky Add to Bag bar)
8. Size Guide Bottom Sheet
9. Wishlist
10. Shopping Bag + Coupon Bottom Sheet
11. Checkout (Address + PayU Payment)
12. Order Confirmation & Live Order Tracking
13. Profile, Orders, Saved Addresses, Login, Register, Forgot Password, Notifications, Help, Legal Policies, Offline & Error States

### 6.3 Admin Dashboard (`apps/admin/`)
1. Admin Login (Role-based access control)
2. Dashboard Overview (Orders, Revenue, Low Stock, Brand Split)
3. Brand Management (IYAL CLOTHING & BLOOMS APPAREL assets, taglines, accents)
4. Product & SKU Manager (Create/edit products, upload R2 images, size/color matrix, stock)
5. Collections & Merchandising (Homepage panels, featured edits)
6. Order Management (Status updates, fulfillment, cancellations, refunds)
7. Coupon & Promotion Manager
8. Customer Directory & Audit Log

---

## 7. Core User Journeys

1. **Brand Discovery → Purchase:** Homepage Split Hero → Brand Hub (`IYAL` or `BLOOMS`) → Filter by Size/Color → PDP → Add to Bag → Checkout (PayU) → Order Confirmation → Tracking.
2. **Search → Quick Add:** Search Icon → Query / Popular Chip → Product Card → Quick Add Modal/Sheet → Select Size → Add to Bag.
3. **Wishlist → Bag:** Product Card / PDP Heart → Wishlist → Move to Bag (select size/color) → Checkout.
4. **Account Management:** Register/Login → Save Address → Faster Checkout → View Order History → Request Return.

---

## 8. Reusable Component Library (`packages/design-system/`)

- **Branding:** `BrandLockup`, `IyalWordmark`, `BloomsWordmark`, `ButterflyMark`, `BrandBadge`
- **Navigation:** `AnnouncementBar`, `Header`, `NavDropdown`, `MobileDrawer`, `BottomTabBar`, `Footer`
- **Merchandising:** `BrandHeroPanel`, `EditorialBanner`, `CategoryTile`, `ProductCard`, `ProductGrid`, `QuickAddSheet`
- **Commerce:** `ColorSwatch`, `SizeSelector`, `QtyStepper`, `PriceDisplay`, `CouponForm`, `OrderSummary`, `OrderTimeline`
- **Forms & Feedback:** `Button` (Primary, Secondary, Outline, Ghost), `Input`, `Select`, `RadioCard`, `Accordion`, `Modal`, `BottomSheet`, `Toast`, `EmptyState`, `SkeletonLoader`

---

## 9. Accessibility Standards (WCAG 2.1 AA)

- Color contrast minimum **4.5:1** for body text and **3:1** for large text/UI icons.
- Semantic heading order: exactly one `<h1>` per page.
- Visible `:focus-visible` outlines (`2px solid`, `4px` offset) on all interactive controls.
- Full keyboard support (`Tab`, `Enter`, `Space`, `Escape` to close modals/drawers/dropdowns).
- Proper `aria-label`, `aria-expanded`, `aria-pressed`, `role="status"`, and `autocomplete` attributes on all forms.
- Touch targets minimum `44px × 44px`.

---

## 10. Pending Assets & Business Data (`PENDING / TBD`)

> [!IMPORTANT]
> No invented business information, prices, or stock details may be shipped to production.

| Item | Status | Notes |
|---|---|---|
| Final high-res `IYAL CLOTHING` logo (SVG/PNG) | **PENDING / TBD** | Must include light & dark variants |
| Final high-res `BLOOMS APPAREL` butterfly logo (SVG/PNG) | **PENDING / TBD** | Must include light & dark variants |
| High-resolution campaign & hero photography | **PENDING / TBD** | Minimum `1600px` wide landscape for desktop heroes |
| High-resolution SKU product photography (`3:4`) | **PENDING / TBD** | Minimum `1200 × 1600px` per image; legacy `reference-assets/images/0–7.webp` are too low-res (~286×386) |
| Final SKU list, product names, prices & stock counts | **PENDING / TBD** | Legacy `reference-assets/sample.json` is reference only |
| Exact size charts & garment measurements | **PENDING / TBD** | Required per category (T-shirts, polos, shirts, etc.) |
| Business email, phone number & physical address | **PENDING / TBD** | For Contact page, invoices, and footer |
| Legal policies (Shipping, Returns, Privacy, Terms) | **PENDING / TBD** | Must be legally reviewed before launch |
| PayU merchant credentials & webhook secret | **PENDING / TBD** | Stored exclusively in Cloudflare Workers secrets |
| Cloudflare D1 database ID, R2 bucket & domain | **PENDING / TBD** | Provisioned prior to backend implementation |

---

## 11. Repository Structure (Post-Cleanup)

```text
D:\Clothing-Brand-Product\
├── apps\
│   ├── web\                # React + TypeScript + Vite (placeholder)
│   ├── mobile\             # React Native + Expo for Android & iOS (placeholder)
│   └── admin\              # Admin Dashboard (placeholder)
├── packages\
│   └── design-system\      # Shared tokens & component specs (placeholder)
├── services\
│   └── api\                # Cloudflare Workers + D1 + R2 + PayU (placeholder)
├── reference-assets\       # Legacy prototype images, sample.json & favicon (NOT for production)
├── .figma\                 # Existing Figma Make metadata (preserved)
├── .gitignore              # Preserved
└── README.md               # This complete UI/UX & architecture specification
```

**Backup Location (outside repo):** `D:\Clothing-Brand-Product-Backup\`
- `React-Web-Frontend\` — **41 / 41 files verified** (`1.98 MB`, `0 failed`)
- `Flutter-Mobile-Frontend\` — **38 / 38 files verified** (`1.89 MB`, `0 failed`)

---

## 12. Phase 5 Design Review Gate

**Stopped at Phase 5.** No website, mobile, admin, backend, database, or payment code has been written, and nothing has been committed or pushed.

### Decisions Requiring Your Approval Before Phase 6 Implementation
1. Approve this `README.md` design system (colors, Playfair Display + Inter, spacing, `3:4` product imagery).
2. Approve the 25-screen web inventory, matching React Native + Expo mobile screens, and Admin Dashboard scope.
3. Confirm dual-brand homepage layout (equal 50/50 split hero for `IYAL CLOTHING` and `BLOOMS APPAREL`).
4. Confirm whether to proceed with **mock placeholder data** during Phase 6 UI scaffolding until final `PENDING / TBD` assets and prices are supplied.
