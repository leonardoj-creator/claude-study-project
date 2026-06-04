// @vitest-environment node
import { test, expect, vi, beforeEach, describe } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));

import { cookies } from "next/headers";
import { decodeJwt } from "jose";
import { createSession } from "@/lib/auth";

function makeCookieStore() {
  return { get: vi.fn(), set: vi.fn(), delete: vi.fn() };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createSession", () => {
  test("sets an httpOnly cookie named auth-token", async () => {
    const store = makeCookieStore();
    (cookies as any).mockResolvedValue(store);

    await createSession("user-1", "user@example.com");

    expect(store.set).toHaveBeenCalledOnce();
    const [name, , options] = store.set.mock.calls[0];
    expect(name).toBe("auth-token");
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
    expect(options.path).toBe("/");
    expect(options.secure).toBe(false); // NODE_ENV is "test" in this environment
  });

  test("sets cookie expiry approximately 7 days from now", async () => {
    const store = makeCookieStore();
    (cookies as any).mockResolvedValue(store);

    const before = Date.now();
    await createSession("user-1", "user@example.com");
    const after = Date.now();

    const [, , options] = store.set.mock.calls[0];
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    expect(options.expires.getTime()).toBeGreaterThanOrEqual(before + sevenDays);
    expect(options.expires.getTime()).toBeLessThanOrEqual(after + sevenDays + 1000);
  });

  test("stores a signed JWT encoding userId and email", async () => {
    const store = makeCookieStore();
    (cookies as any).mockResolvedValue(store);

    await createSession("user-1", "user@example.com");

    const token: string = store.set.mock.calls[0][1];
    const claims = decodeJwt(token);
    expect(claims.userId).toBe("user-1");
    expect(claims.email).toBe("user@example.com");
  });
});
