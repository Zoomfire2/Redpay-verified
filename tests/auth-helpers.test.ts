import { describe, expect, it } from "bun:test";
import { authEmailForIdentifier, friendlyAuthError, normalizeLoginIdentifier } from "../src/lib/auth-helpers";

describe("authentication helpers", () => {
  it("trims username input and maps it to the same address used at signup", () => {
    expect(normalizeLoginIdentifier("  MyName  ")).toBe("MyName");
    expect(authEmailForIdentifier("  MyName  ")).toBe("myname@redpay.ng");
  });

  it("normalizes real email addresses before sign-in", () => {
    expect(normalizeLoginIdentifier("  USER@Example.COM  ")).toBe("user@example.com");
    expect(authEmailForIdentifier("  USER@Example.COM  ")).toBe("user@example.com");
  });

  it("replaces misleading credential errors with a clear recovery message", () => {
    expect(friendlyAuthError(new Error("Invalid login credentials")))
      .toBe("Username or password is incorrect. Check your details and try again.");
  });
});