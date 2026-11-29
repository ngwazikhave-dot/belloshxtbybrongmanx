import test from "node:test";
import assert from "node:assert/strict";
import validationHelpers from "../.tmp-test/validations/admin-auth.js";

const { passwordRecoveryEmailSchema, passwordUpdateError } = validationHelpers;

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
