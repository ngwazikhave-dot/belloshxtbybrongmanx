import test from "node:test";
import assert from "node:assert/strict";
import validationHelpers from "../.tmp-test/validations/admin-auth.js";
import orderTokenSecretHelpers from "../.tmp-test/order-token-secret.js";

const {
  adminSignInEmailSchema,
  adminSignInFailureMessage,
  classifyAdminAuthFailure,
  passwordRecoveryEmailSchema,
  passwordUpdateError,
} = validationHelpers;
const { resolveOrderCookieSecret, resolveOrderIpSalt } = orderTokenSecretHelpers;

test("normalizes sign-in emails and reports authentication throttling separately", () => {
  assert.equal(adminSignInEmailSchema.parse(" Admin@Example.COM "), "admin@example.com");
  assert.equal(adminSignInEmailSchema.safeParse("not-an-email").success, false);
  assert.equal(classifyAdminAuthFailure({ status: 429 }), "rate_limited");
  assert.equal(classifyAdminAuthFailure({ code: "over_request_rate_limit", status: 400 }), "rate_limited");
  assert.equal(classifyAdminAuthFailure({ status: 503 }), "temporarily_unavailable");
  assert.equal(classifyAdminAuthFailure({ status: 400, code: "invalid_credentials" }), "invalid_credentials");
});

test("keeps non-admin access denied while distinguishing verification failures from bad credentials", () => {
  assert.equal(adminSignInFailureMessage("admin_access_denied"), "Email or password is not valid.");
  assert.notEqual(
    adminSignInFailureMessage("profile_verification"),
    adminSignInFailureMessage("invalid_credentials"),
  );
});

test("normalizes a valid recovery email and rejects malformed addresses", () => {
  assert.equal(passwordRecoveryEmailSchema.parse(" admin@example.com "), "admin@example.com");
  assert.equal(passwordRecoveryEmailSchema.safeParse("not-an-email").success, false);
  assert.equal(passwordRecoveryEmailSchema.safeParse("x".repeat(250) + "@example.com").success, false);
});

test("requires a strong-enough matching password confirmation", () => {
  assert.equal(passwordUpdateError("short", "short"), "Use a password with at least 8 characters.");
  assert.equal(passwordUpdateError("long-enough", "different"), "The passwords do not match.");
  assert.equal(passwordUpdateError("p".repeat(129), "p".repeat(129)), "Use a password no longer than 128 characters.");
  assert.equal(passwordUpdateError("correct-horse", "correct-horse"), null);
});

test("requires strong order secrets in production and keeps development fallbacks", () => {
  assert.throws(() => resolveOrderCookieSecret(undefined, "production"), /ORDER_COOKIE_SECRET/);
  assert.throws(() => resolveOrderCookieSecret("too-short", "production"), /32 characters/);
  assert.equal(resolveOrderCookieSecret(` ${"p".repeat(48)} `, "production"), "p".repeat(48));
  assert.equal(resolveOrderCookieSecret(undefined, "development"), "bello-dev-secret");
  assert.throws(() => resolveOrderIpSalt(undefined, "production"), /ORDER_IP_SALT/);
  assert.throws(() => resolveOrderIpSalt("too-short", "production"), /32 characters/);
  assert.equal(resolveOrderIpSalt("s".repeat(48), "production"), "s".repeat(48));
  assert.equal(resolveOrderIpSalt(undefined, "development"), "bello");
});
