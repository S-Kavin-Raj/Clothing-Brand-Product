import { z } from "zod";
import {
  buildPayuRequestHash,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifyPayuResponseHash,
  verifySessionToken,
  type SessionPayload,
} from "./lib/crypto";

export interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  ENVIRONMENT: string;
  ALLOWED_ORIGINS: string;
  AUTH_SECRET?: string;
  PAYU_MERCHANT_KEY?: string;
  PAYU_MERCHANT_SALT?: string;
  PAYU_BASE_URL: string;
  PAYU_VERIFY_URL: string;
  PAYU_SUCCESS_URL?: string;
  PAYU_FAILURE_URL?: string;
  R2_PUBLIC_BASE_URL: string;
}

export function calculateTotals(
  items: Array<{ unitPricePaise: number; qty: number }>,
  discountPaise = 0,
) {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.qty,
    0,
  );
  const shippingPaise = subtotalPaise === 0 || subtotalPaise >= 149900 ? 0 : 9900;
  const safeDiscount = Math.min(Math.max(0, discountPaise), subtotalPaise);
  return {
    subtotalPaise,
    shippingPaise,
    discountPaise: safeDiscount,
    totalPaise: subtotalPaise + shippingPaise - safeDiscount,
  };
}

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin =
    allowed.includes(origin) || env.ENVIRONMENT === "development"
      ? origin || "*"
      : allowed[0] || "";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function json(req: Request, env: Env, data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders(req, env),
  });
}

async function getAuth(
  req: Request,
  env: Env,
): Promise<SessionPayload | null> {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ") || !env.AUTH_SECRET) return null;
  return verifySessionToken(auth.slice(7), env.AUTH_SECRET);
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        qty: z.number().int().min(1).max(20),
      }),
    )
    .min(1),
  couponCode: z.string().trim().optional(),
  address: z.object({
    name: z.string().trim().min(2),
    email: z.string().email(),
    phone: z.string().regex(/^(\+91 ?)?[6-9]\d{9}$/),
    line1: z.string().trim().min(5),
    city: z.string().trim().min(2),
    state: z.string().trim().min(2),
    pin: z.string().regex(/^[1-9]\d{5}$/),
  }),
});

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(req, env) });
    }

    const url = new URL(req.url);
    const path = url.pathname;

    try {
      // Health check
      if (path === "/api/v1/health") {
        return json(req, env, {
          ok: true,
          service: "fashion-haven-api",
          platform: "FASHION HAVEN",
          brands: ["iyal", "blooms"],
        });
      }

      // ─── BRANDS ─────────────────────────────────────────────────────────────
      if (path === "/api/v1/brands" && req.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, name, tagline, description, primary_color, secondary_color, logo_url FROM brands WHERE is_active = 1 ORDER BY id DESC",
        ).all();
        return json(req, env, { data: results });
      }

      // ─── CATEGORIES ─────────────────────────────────────────────────────────
      if (path === "/api/v1/categories" && req.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, slug, name FROM categories ORDER BY sort_order ASC",
        ).all();
        return json(req, env, { data: results });
      }

      // ─── PRODUCTS & SEARCH ──────────────────────────────────────────────────
      if (
        (path === "/api/v1/products" || path === "/api/v1/search") &&
        req.method === "GET"
      ) {
        const brand = url.searchParams.get("brand");
        const category = url.searchParams.get("category");
        const q = (url.searchParams.get("q") || "").trim();
        const limit = Math.min(Number(url.searchParams.get("limit")) || 24, 60);
        const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

        const clauses = ["p.is_active = 1"];
        const binds: unknown[] = [];
        if (brand === "iyal" || brand === "blooms") {
          clauses.push("p.brand_id = ?");
          binds.push(brand);
        }
        if (category) {
          clauses.push("c.slug = ?");
          binds.push(category);
        }
        if (q) {
          clauses.push("(p.name LIKE ? OR p.description LIKE ? OR p.sku_prefix LIKE ?)");
          const like = `%${q}%`;
          binds.push(like, like, like);
        }

        const sql = `
          SELECT p.id, p.brand_id, b.name AS brand_name, p.sku_prefix, p.name, p.slug,
                 p.description, p.fabric_note, p.price_paise, p.compare_at_paise,
                 p.is_new, p.is_best_seller, c.name AS category_name, c.slug AS category_slug
          FROM products p
          JOIN brands b ON b.id = p.brand_id
          JOIN categories c ON c.id = p.category_id
          WHERE ${clauses.join(" AND ")}
          ORDER BY p.is_new DESC, p.created_at DESC
          LIMIT ? OFFSET ?`;
        binds.push(limit, offset);

        const { results } = await env.DB.prepare(sql).bind(...binds).all();
        return json(req, env, { data: results, pagination: { limit, offset } });
      }

      if (path.startsWith("/api/v1/products/") && req.method === "GET") {
        const id = path.slice("/api/v1/products/".length);
        const product = await env.DB.prepare(
          `SELECT p.*, b.name AS brand_name, b.tagline AS brand_tagline, c.name AS category_name
           FROM products p
           JOIN brands b ON b.id = p.brand_id
           JOIN categories c ON c.id = p.category_id
           WHERE (p.id = ? OR p.slug = ?) AND p.is_active = 1`,
        )
          .bind(id, id)
          .first();
        if (!product) return json(req, env, { error: "Product not found" }, 404);

        const { results: variants } = await env.DB.prepare(
          `SELECT v.id, v.sku, v.price_override_paise, s.label AS size, c.name AS color, c.hex AS color_hex,
                  COALESCE(i.stock_qty - i.reserved_qty, 0) AS available_qty
           FROM product_variants v
           JOIN sizes s ON s.id = v.size_id
           JOIN colors c ON c.id = v.color_id
           LEFT JOIN inventory i ON i.variant_id = v.id
           WHERE v.product_id = ? AND v.is_active = 1`,
        )
          .bind((product as { id: string }).id)
          .all();

        const { results: images } = await env.DB.prepare(
          "SELECT id, url, alt_text, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC",
        )
          .bind((product as { id: string }).id)
          .all();

        return json(req, env, { data: { ...product, variants, images } });
      }

      // ─── AUTH ───────────────────────────────────────────────────────────────
      if (path === "/api/v1/auth/register" && req.method === "POST") {
        if (!env.AUTH_SECRET) {
          return json(req, env, { error: "AUTH_SECRET not configured" }, 503);
        }
        const parsed = registerSchema.safeParse(await req.json());
        if (!parsed.success) {
          return json(req, env, { error: "Invalid input", details: parsed.error.flatten() }, 400);
        }
        const { name, email, password, phone } = parsed.data;
        const id = crypto.randomUUID();
        const passwordHash = await hashPassword(password);
        await env.DB.prepare(
          "INSERT INTO users (id, role_id, name, email, phone, password_hash) VALUES (?, 'customer', ?, ?, ?, ?)",
        )
          .bind(id, name, email.toLowerCase(), phone || null, passwordHash)
          .run();
        const token = await signSessionToken(
          { sub: id, email: email.toLowerCase(), role: "customer", exp: Date.now() + 7 * 86400_000 },
          env.AUTH_SECRET,
        );
        return json(req, env, { token, user: { id, name, email: email.toLowerCase(), role: "customer" } }, 201);
      }

      if (path === "/api/v1/auth/login" && req.method === "POST") {
        if (!env.AUTH_SECRET) {
          return json(req, env, { error: "AUTH_SECRET not configured" }, 503);
        }
        const parsed = loginSchema.safeParse(await req.json());
        if (!parsed.success) {
          return json(req, env, { error: "Invalid credentials payload" }, 400);
        }
        const user = await env.DB.prepare(
          "SELECT id, role_id, name, email, password_hash, is_active FROM users WHERE email = ?",
        )
          .bind(parsed.data.email.toLowerCase())
          .first<{ id: string; role_id: "customer" | "staff" | "admin"; name: string; email: string; password_hash: string; is_active: number }>();

        if (!user || !user.is_active || !(await verifyPassword(parsed.data.password, user.password_hash))) {
          return json(req, env, { error: "Invalid email or password" }, 401);
        }
        const token = await signSessionToken(
          { sub: user.id, email: user.email, role: user.role_id, exp: Date.now() + 7 * 86400_000 },
          env.AUTH_SECRET,
        );
        return json(req, env, { token, user: { id: user.id, name: user.name, email: user.email, role: user.role_id } });
      }

      // ─── CHECKOUT + PAYU SANDBOX INITIATION ─────────────────────────────────
      if (path === "/api/v1/checkout" && req.method === "POST") {
        const parsed = checkoutSchema.safeParse(await req.json());
        if (!parsed.success) {
          return json(req, env, { error: "Invalid checkout data", details: parsed.error.flatten() }, 400);
        }
        if (!env.PAYU_MERCHANT_KEY || !env.PAYU_MERCHANT_SALT) {
          return json(req, env, { error: "PayU sandbox credentials are not configured in Worker secrets" }, 503);
        }

        // Recalculate prices server-side from D1 (never trust client prices)
        const orderItems: Array<{
          variantId: string;
          productId: string;
          brandId: string;
          productName: string;
          sku: string;
          sizeLabel: string;
          colorName: string;
          qty: number;
          unitPricePaise: number;
        }> = [];

        for (const reqItem of parsed.data.items) {
          const row = await env.DB.prepare(
            `SELECT v.id AS variant_id, v.sku, v.price_override_paise,
                    p.id AS product_id, p.brand_id, p.name AS product_name, p.price_paise,
                    s.label AS size_label, c.name AS color_name,
                    COALESCE(i.stock_qty - i.reserved_qty, 0) AS available_qty
             FROM product_variants v
             JOIN products p ON p.id = v.product_id
             JOIN sizes s ON s.id = v.size_id
             JOIN colors c ON c.id = v.color_id
             LEFT JOIN inventory i ON i.variant_id = v.id
             WHERE v.id = ? AND v.is_active = 1 AND p.is_active = 1`,
          )
            .bind(reqItem.variantId)
            .first<{
              variant_id: string;
              sku: string;
              price_override_paise: number | null;
              product_id: string;
              brand_id: string;
              product_name: string;
              price_paise: number;
              size_label: string;
              color_name: string;
              available_qty: number;
            }>();

          if (!row) return json(req, env, { error: `Variant not found: ${reqItem.variantId}` }, 404);
          if (row.available_qty < reqItem.qty) {
            return json(req, env, { error: `Insufficient stock for ${row.sku}` }, 409);
          }

          orderItems.push({
            variantId: row.variant_id,
            productId: row.product_id,
            brandId: row.brand_id,
            productName: row.product_name,
            sku: row.sku,
            sizeLabel: row.size_label,
            colorName: row.color_name,
            qty: reqItem.qty,
            unitPricePaise: row.price_override_paise ?? row.price_paise,
          });
        }

        const totals = calculateTotals(orderItems, 0);
        const orderId = crypto.randomUUID();
        const orderRef = `IB-${Date.now()}`;
        const txnid = `TXN-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
        const amountStr = (totals.totalPaise / 100).toFixed(2);
        const session = await getAuth(req, env);

        await env.DB.prepare(
          `INSERT INTO orders (id, order_ref, user_id, status, subtotal_paise, shipping_paise, discount_paise, total_paise)
           VALUES (?, ?, ?, 'pending_payment', ?, ?, ?, ?)`,
        )
          .bind(orderId, orderRef, session?.sub || null, totals.subtotalPaise, totals.shippingPaise, totals.discountPaise, totals.totalPaise)
          .run();

        for (const it of orderItems) {
          await env.DB.prepare(
            `INSERT INTO order_items (id, order_id, product_id, brand_id, variant_id, product_name, sku, size_label, color_name, qty, unit_price_paise)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
            .bind(crypto.randomUUID(), orderId, it.productId, it.brandId, it.variantId, it.productName, it.sku, it.sizeLabel, it.colorName, it.qty, it.unitPricePaise)
            .run();
          await env.DB.prepare(
            "UPDATE inventory SET reserved_qty = reserved_qty + ?, updated_at = datetime('now') WHERE variant_id = ?",
          )
            .bind(it.qty, it.variantId)
            .run();
        }

        const paymentId = crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO payments (id, order_id, provider, txnid, status, amount_paise) VALUES (?, ?, 'payu', ?, 'initiated', ?)",
        )
          .bind(paymentId, orderId, txnid, totals.totalPaise)
          .run();

        const hash = await buildPayuRequestHash({
          key: env.PAYU_MERCHANT_KEY,
          txnid,
          amount: amountStr,
          productinfo: orderRef,
          firstname: parsed.data.address.name,
          email: parsed.data.address.email,
          salt: env.PAYU_MERCHANT_SALT,
        });

        return json(req, env, {
          orderRef,
          totals,
          payu: {
            action: env.PAYU_BASE_URL,
            fields: {
              key: env.PAYU_MERCHANT_KEY,
              txnid,
              amount: amountStr,
              productinfo: orderRef,
              firstname: parsed.data.address.name,
              email: parsed.data.address.email,
              phone: parsed.data.address.phone,
              surl: env.PAYU_SUCCESS_URL || "",
              furl: env.PAYU_FAILURE_URL || "",
              hash,
            },
          },
        }, 201);
      }

      // ─── PAYU WEBHOOK (IDEMPOTENT + HASH-VERIFIED) ──────────────────────────
      if (path === "/api/v1/payments/payu/webhook" && req.method === "POST") {
        if (!env.PAYU_MERCHANT_KEY || !env.PAYU_MERCHANT_SALT) {
          return json(req, env, { error: "PayU credentials missing" }, 503);
        }
        const form = await req.formData();
        const txnid = String(form.get("txnid") || "");
        const status = String(form.get("status") || "");
        const amount = String(form.get("amount") || "");
        const productinfo = String(form.get("productinfo") || "");
        const firstname = String(form.get("firstname") || "");
        const email = String(form.get("email") || "");
        const receivedHash = String(form.get("hash") || "");

        const valid = await verifyPayuResponseHash({
          key: env.PAYU_MERCHANT_KEY,
          txnid,
          amount,
          productinfo,
          firstname,
          email,
          status,
          salt: env.PAYU_MERCHANT_SALT,
          receivedHash,
        });
        if (!valid) return json(req, env, { error: "Invalid PayU signature" }, 400);

        const payment = await env.DB.prepare(
          "SELECT id, order_id, status FROM payments WHERE txnid = ?",
        )
          .bind(txnid)
          .first<{ id: string; order_id: string; status: string }>();
        if (!payment) return json(req, env, { error: "Payment not found" }, 404);

        await env.DB.prepare(
          "INSERT INTO payment_events (id, payment_id, txnid, event_type, verified, payload_summary) VALUES (?, ?, ?, ?, 1, ?)",
        )
          .bind(crypto.randomUUID(), payment.id, txnid, `webhook:${status}`, `amount=${amount}`)
          .run();

        // Idempotent transition
        if (payment.status !== "initiated") {
          return json(req, env, { ok: true, idempotent: true });
        }

        if (status === "success") {
          await env.DB.prepare("UPDATE payments SET status = 'success', updated_at = datetime('now') WHERE id = ?")
            .bind(payment.id)
            .run();
          await env.DB.prepare("UPDATE orders SET status = 'confirmed', updated_at = datetime('now') WHERE id = ?")
            .bind(payment.order_id)
            .run();
        } else {
          await env.DB.prepare("UPDATE payments SET status = 'failed', updated_at = datetime('now') WHERE id = ?")
            .bind(payment.id)
            .run();
        }
        return json(req, env, { ok: true, status });
      }

      // ─── ADMIN AUTHORIZED R2 UPLOAD ─────────────────────────────────────────
      if (path === "/api/v1/uploads" && req.method === "POST") {
        const session = await getAuth(req, env);
        if (!session || (session.role !== "admin" && session.role !== "staff")) {
          return json(req, env, { error: "Admin authorization required" }, 403);
        }
        const form = await req.formData();
        const brand = String(form.get("brand") || "");
        const file = form.get("file");
        if (brand !== "iyal" && brand !== "blooms") {
          return json(req, env, { error: "Brand must be iyal or blooms" }, 400);
        }
        if (!(file instanceof File)) {
          return json(req, env, { error: "Missing image file" }, 400);
        }
        const allowedTypes = ["image/webp", "image/jpeg", "image/png"];
        if (!allowedTypes.includes(file.type)) {
          return json(req, env, { error: "Unsupported image type" }, 400);
        }
        if (file.size > 5 * 1024 * 1024) {
          return json(req, env, { error: "Image exceeds 5MB limit" }, 400);
        }
        const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
        const key = `${brand}/products/${crypto.randomUUID()}.${ext}`;
        await env.MEDIA_BUCKET.put(key, await file.arrayBuffer(), {
          httpMetadata: { contentType: file.type },
        });
        return json(req, env, { key, url: `${env.R2_PUBLIC_BASE_URL}/${key}` }, 201);
      }

      // ─── ADMIN OVERVIEW ─────────────────────────────────────────────────────
      if (path === "/api/v1/admin/overview" && req.method === "GET") {
        const session = await getAuth(req, env);
        if (!session || (session.role !== "admin" && session.role !== "staff")) {
          return json(req, env, { error: "Admin authorization required" }, 403);
        }
        const productsCount = await env.DB.prepare("SELECT COUNT(*) AS count FROM products").first<{ count: number }>();
        const ordersCount = await env.DB.prepare("SELECT COUNT(*) AS count FROM orders").first<{ count: number }>();
        return json(req, env, {
          data: {
            products: productsCount?.count ?? 0,
            orders: ordersCount?.count ?? 0,
            brands: ["iyal", "blooms"],
          },
        });
      }

      return json(req, env, { error: "Route not found" }, 404);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Internal server error";
      return json(req, env, { error: env.ENVIRONMENT === "development" ? msg : "Internal server error" }, 500);
    }
  },
};
