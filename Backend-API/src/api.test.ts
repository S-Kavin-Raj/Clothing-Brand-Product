import { describe, it, expect } from "vitest";
import {
  buildPayuRequestHash,
  verifyPayuResponseHash,
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "./lib/crypto";
import { calculateTotals } from "./index";

describe("Backend-API security & commerce logic", () => {
  it("hashes and verifies passwords with PBKDF2", async () => {
    const hash = await hashPassword("StrongPass!123");
    expect(hash.startsWith("pbkdf2$")).toBe(true);
    expect(await verifyPassword("StrongPass!123", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens", async () => {
    const secret = "test-secret-key-for-unit-tests-only";
    const token = await signSessionToken(
      { sub: "u1", email: "user@example.com", role: "admin", exp: Date.now() + 60_000 },
      secret,
    );
    const decoded = await verifySessionToken(token, secret);
    expect(decoded?.sub).toBe("u1");
    expect(decoded?.role).toBe("admin");
    expect(await verifySessionToken(token + "x", secret)).toBeNull();
  });

  it("builds and verifies official PayU SHA-512 hashes", async () => {
    const params = {
      key: "TESTKEY",
      txnid: "TXN-123456",
      amount: "1499.00",
      productinfo: "IB-1001",
      firstname: "Kavin",
      email: "kavin@example.com",
      salt: "TESTSALT",
    };
    const reqHash = await buildPayuRequestHash(params);
    expect(reqHash).toHaveLength(128);

    const { sha512 } = await import("./lib/crypto");
    const responseRaw = [
      params.salt,
      "success",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      params.email,
      params.firstname,
      params.productinfo,
      params.amount,
      params.txnid,
      params.key,
    ].join("|");
    const respHash = await sha512(responseRaw);

    expect(
      await verifyPayuResponseHash({
        ...params,
        status: "success",
        receivedHash: respHash,
      }),
    ).toBe(true);
    expect(
      await verifyPayuResponseHash({
        ...params,
        status: "failure",
        receivedHash: respHash,
      }),
    ).toBe(false);
  });

  it("calculates integer paise totals and shipping threshold accurately", () => {
    const small = calculateTotals([{ unitPricePaise: 99900, qty: 1 }]);
    expect(small.shippingPaise).toBe(9900);
    expect(small.totalPaise).toBe(109800);

    const freeShip = calculateTotals([{ unitPricePaise: 99900, qty: 2 }], 19980);
    expect(freeShip.shippingPaise).toBe(0);
    expect(freeShip.totalPaise).toBe(179820);
  });
});
