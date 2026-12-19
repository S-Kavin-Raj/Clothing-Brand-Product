# PROJECT AUDIT REPORT — IYAL CLOTHING + BLOOMS APPAREL

> **Audit Mode:** Read-only inspection (no source files were modified or deleted).  
> **Repository:** `D:\Clothing-Brand-Product`  
> **Active Branch:** `Testing-Branch` (latest commit: `3468837 storefront: Add brand-aware catalogs and demo account flows`)  
> **Uncommitted Git Entries:** `87` (intentionally uncommitted per instruction)

---

## A. Current Project Structure (`112` non-generated files)

```text
D:\Clothing-Brand-Product\
├── .env.example                 # Environment variable template (no real secrets)
├── .gitignore                   # Ignores node_modules, dist, .env, .wrangler, .dev.vars
├── README.md                    # Master UI/UX & architecture specification
├── .gemini\                     # 62 files — Impeccable project skill & hooks
├── .impeccable\                 # 2 files — config.json & config.local.json
├── Shared-Design-System\        # 5 files — tokens.ts, brands.ts, placeholder.ts, types.ts, catalog.ts
├── Backend-API\                 # 8 files — Cloudflare Workers + D1 SQL + R2 + PayU + tests
├── Web-Storefront\              # 20 files — React + TS + Vite customer storefront
├── Admin-Dashboard\             # 8 files — React + TS + Vite staff dashboard (8 views)
└── Mobile-App\                  # 4 files — React Native + Expo scaffold (Android & iOS)
```

---

## B. Duplicate Directories
- **None.** Old `React-Web-Frontend/` and `Flutter-Mobile-Frontend/` directories were previously removed after backing them up to `D:\Clothing-Brand-Product-Backup\`.
- No duplicate component or page folders exist inside `Web-Storefront/` or `Admin-Dashboard/`.

---

## C. Unnecessary / Local-Only Files
| Path | Reason | Referenced by App? |
|---|---|---|
| `.impeccable/config.local.json` | Stores machine-local Impeccable hook consent; should be gitignored rather than committed | No (Impeccable CLI only) |
| `.gemini/` (`62` files) | Project-level Impeccable skill & hook files; keep if using `/impeccable` in this repo | No (agent tooling only) |

---

## D. Unused Dependencies & Package Audit
| App | Finding | Severity |
|---|---|---|
| `Web-Storefront/package.json` | Includes `@testing-library/react`, `jsdom`, and `vitest`, but **no test files exist yet** inside `Web-Storefront/`. Keep if adding tests next; otherwise unused. | Low |
| `Mobile-App/package.json` | Dependencies are **not installed yet** (`node_modules/` missing). Not verified with `expo` or `tsc`. | Medium |
| `Backend-API/package.json` | Clean (`zod`, `@cloudflare/workers-types`, `typescript`, `vitest`, `wrangler`). | OK |
| `Admin-Dashboard/package.json` | Clean (`react`, `react-dom`, `lucide-react`, `@fontsource-variable/*`, `vite`, `typescript`). | OK |

---

## E. Dead Code & Duplicate Data
- **`Mobile-App/App.tsx`:** Duplicates `COLORS`, `PRODUCTS`, and brand names locally instead of importing from `Shared-Design-System/` (`tokens.ts`, `brands.ts`, `catalog.ts`).
- **Legacy brand/folder references:** **Zero** exist in application code. The only occurrences of `JOTHI APPAREL`, `BLOOMS STUDIO`, `React-Web-Frontend`, and `Flutter-Mobile-Frontend` are historical notes in `README.md` (lines `37`, `273`, `274`).

---

## F. Architecture Problems
1. **Frontend ↔ Backend wiring not yet connected:**
   - `Web-Storefront/src/store.tsx` and `Admin-Dashboard/src/App.tsx` currently read from `Shared-Design-System/catalog.ts` (`placeholderProducts`) and client-side state/`localStorage`, rather than making live `fetch()` calls to `Backend-API` (`/api/v1/*`).
2. **Mobile does not consume `Shared-Design-System/`:**
   - `Mobile-App/` lacks a Metro/tsconfig alias (`@ds/*`) to share design tokens and types directly with Web and Admin.
3. **Authentication:**
   - `Backend-API/src/index.ts` implements PBKDF2 password hashing + HMAC-SHA256 session tokens in `/api/v1/auth/*` (compatible with Cloudflare Workers & D1), while the spec notes Better Auth as the preferred future target once D1 is provisioned.
4. **D1 & R2 IDs:**
   - `Backend-API/wrangler.jsonc` correctly uses placeholder `REPLACE_WITH_YOUR_D1_DATABASE_ID` and `https://media.example.com` (not real production resources).

---

## G. TypeScript, Build & Test Status
| Module | TypeCheck / Build | Tests |
|---|---|---|
| `Web-Storefront/` | `tsc --noEmit && vite build --base ./` **PASS** (`1.97s`) | **None yet** |
| `Admin-Dashboard/` | `tsc --noEmit && vite build --base ./` **PASS** (`1.84s`) | **None yet** |
| `Backend-API/` | `tsc --noEmit` **PASS** | `vitest run` **PASS** (`4/4`) |
| `Mobile-App/` | **Not run** (`node_modules` not installed) | **None yet** |

---

## H. Security Concerns
- **Good:** Zero real API keys, tokens, or PayU credentials exist in the repo. `.env` and `.dev.vars` are in `.gitignore`.
- **Action needed:** Add `.impeccable/config.local.json` to `.gitignore` so local machine state is not accidentally committed.
- **Action needed before launch:** Configure `AUTH_SECRET`, `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT`, and real `ALLOWED_ORIGINS` strictly in Cloudflare Workers secrets (never in frontend code).

---

## I. Recommended Clean Folder Structure
The current top-level structure is already clean and production-oriented — **no major reorganization is required**:

```text
D:\Clothing-Brand-Product\
├── Shared-Design-System\     # Single source of truth for tokens, brands, types & placeholders
├── Backend-API\              # Cloudflare Workers + D1 SQL migrations + R2 + PayU sandbox
├── Web-Storefront\           # React + TS + Vite storefront (connect to VITE_API_BASE_URL)
├── Admin-Dashboard\          # React + TS + Vite staff dashboard (connect to VITE_API_BASE_URL)
├── Mobile-App\               # React Native + Expo (wire to Shared-Design-System + API)
├── .env.example
├── .gitignore                # Add .impeccable/config.local.json
└── README.md
```

---

## J. Files Safe to Remove (Only After Approval)
- **None inside application source folders.**
- Optional cleanup: gitignore `.impeccable/config.local.json` (and `.gemini/` only if you stop using the Impeccable skill).

## K. Files That Must Be Preserved
- `README.md`, `.env.example`, `.gitignore`
- `Shared-Design-System/*` (`tokens.ts`, `brands.ts`, `placeholder.ts`, `types.ts`, `catalog.ts`)
- `Backend-API/*` (especially `migrations/0001_initial_schema.sql`, `src/lib/crypto.ts`, `src/index.ts`, `src/api.test.ts`, `wrangler.jsonc`)
- `Web-Storefront/*`, `Admin-Dashboard/*`, `Mobile-App/*`
- External backup: `D:\Clothing-Brand-Product-Backup\`

---

## Summary
1. **Total files inspected:** `112` non-generated files (`50` project source/config + `62` `.gemini/` Impeccable skill files + `2` `.impeccable/` — wait: `48` project source/config + `64` Impeccable/config files = `112`).
2. **Total potential unnecessary files:** `1` local state file (`.impeccable/config.local.json`) — **0** duplicate app folders or dead source files.
3. **Critical problems:**
   - `Web-Storefront` & `Admin-Dashboard` are not yet wired to live `Backend-API` endpoints.
   - `Mobile-App` duplicates tokens/products instead of importing `Shared-Design-System/` and has not been installed/built yet.
   - `Web-Storefront` & `Admin-Dashboard` have no automated tests yet.
4. **Recommended cleanup & completion sequence:**
   1. Add `.impeccable/config.local.json` to `.gitignore`.
   2. Apply the 8 homepage responsive fixes from the live browser audit (`Web-Storefront/src/global.css` + `Shared-Design-System/placeholder.ts`).
   3. Wire `Web-Storefront`, `Admin-Dashboard`, and `Mobile-App` to `Backend-API` via a shared API client (`VITE_API_BASE_URL` / `EXPO_PUBLIC_API_BASE_URL`).
   4. Add automated Vitest tests for `Web-Storefront` and `Admin-Dashboard`.
   5. Install and verify `Mobile-App` (`npm install` + `npx tsc --noEmit`).
   6. Provision real Cloudflare D1/R2 IDs, `AUTH_SECRET`, and PayU sandbox secrets when ready.

---

## What I Need From You
1. **Confirm** whether to proceed with the 6-step sequence above (starting with the `.gitignore` update + 8 homepage responsive fixes).
2. **Business assets & data (when ready):** Final high-res `IYAL CLOTHING` & `BLOOMS APPAREL` logos, `3:4` product photography, real SKUs/prices/stock, size charts, contact details, and legal policies.
3. **Cloudflare & PayU (when ready for live backend):** D1 `database_id`, R2 bucket/CDN domain, `AUTH_SECRET`, and PayU **sandbox** key + salt (stored locally in `.dev.vars` / Wrangler secrets, never pasted into Git).
