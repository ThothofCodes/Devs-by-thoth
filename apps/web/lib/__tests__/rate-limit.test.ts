import { test } from "node:test";
import assert from "node:assert/strict";
// Note: `.ts` extension is required because Node.js --experimental-strip-types
// resolves imports with the extension as-is, and the bundler (Next.js/tsc)
// strips them during compilation. Both paths work in their respective contexts.
import { checkRateLimit, getClientIp } from "../rate-limit.ts";

test("allows requests up to the limit, then blocks", () => {
  const key = `test-${Math.random()}`;
  assert.equal(checkRateLimit(key, 2, 10_000), true);
  assert.equal(checkRateLimit(key, 2, 10_000), true);
  assert.equal(checkRateLimit(key, 2, 10_000), false);
});

test("different keys have independent limits", () => {
  const keyA = `test-a-${Math.random()}`;
  const keyB = `test-b-${Math.random()}`;
  assert.equal(checkRateLimit(keyA, 1, 10_000), true);
  assert.equal(checkRateLimit(keyA, 1, 10_000), false);
  // keyB is unaffected by keyA's usage.
  assert.equal(checkRateLimit(keyB, 1, 10_000), true);
});

test("getClientIp reads the first address in a forwarded chain", () => {
  const req = new Request("https://example.com", {
    headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
  });
  assert.equal(getClientIp(req), "1.2.3.4");
});

test("getClientIp falls back to 'unknown' with no header", () => {
  const req = new Request("https://example.com");
  assert.equal(getClientIp(req), "unknown");
});
