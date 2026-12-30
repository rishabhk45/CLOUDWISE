import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth/session";

const TEST_SECRET = "0123456789abcdef0123456789abcdef";

describe("password hashing and signed sessions", () => {
  it("hashes with scrypt salt and rejects wrong passwords", () => {
    const hash = hashPassword("StrongEvalPass!123");
    expect(hash).toContain(":");
    expect(verifyPassword("StrongEvalPass!123", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
    expect(verifyPassword("StrongEvalPass!123", "malformed")).toBe(false);
  });

  it("creates verifiable HMAC session tokens and rejects tampering", () => {
    const token = createSessionToken("evaluator@cloudwise.example", TEST_SECRET);
    const verified = verifySessionToken(token, TEST_SECRET);
    expect(verified?.email).toBe("evaluator@cloudwise.example");

    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    expect(verifySessionToken(tampered, TEST_SECRET)).toBeNull();
    expect(verifySessionToken(token, "different-secret-0123456789abcdef")).toBeNull();
  });
});
