import { test } from "node:test";
import assert from "node:assert/strict";
// Note: `.ts` extension is required because Node.js --experimental-strip-types
// resolves imports with the extension as-is, and the bundler (Next.js/tsc)
// strips them during compilation. Both paths work in their respective contexts.
import authConfig from "../auth.config.ts";

test("session strategy is jwt (required for the Credentials provider)", () => {
  assert.equal(authConfig.session.strategy, "jwt");
});

test("signIn page points at the custom login page", () => {
  assert.equal(authConfig.pages.signIn, "/admin/login");
});

test("session callback maps token.role onto session.user", () => {
  const token = { role: "owner", email: "x@example.com" };
  const session = {
    user: { id: "1", email: "x@example.com", emailVerified: null },
    sessionToken: "x",
    userId: "1",
    expires: new Date(),
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test helper, runtime types don't match static types
  const result = authConfig.callbacks.session({ session, token } as any);
  assert.equal((result.user as { role?: string }).role, "owner");
});

test("session callback returns session unchanged if session.user is undefined", () => {
  // Testing the edge case where session has no user property
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- testing edge case with intentionally invalid input
  const result = authConfig.callbacks.session({ session: {}, token: {} } as any);
  assert.deepEqual(result, {});
});

test("config has no providers -- this is what keeps Mongoose out of proxy.ts's import graph", () => {
  // See the comment at the top of ../auth.config.ts and
  // .qoder/specs/02-mending-the-gate.md, suspect 2. This assertion is
  // the regression test for that fix: if someone ever adds a
  // Credentials provider directly to this file instead of to
  // ../auth.ts, this test catches it before proxy.ts's bundle does.
  assert.ok(Array.isArray(authConfig.providers));
  assert.equal(authConfig.providers.length, 0);
});
