import assert from "node:assert/strict";
import test from "node:test";
import { getMembershipPlan, isMembershipCheckoutAvailable, isMembershipPlanId } from "../lib/billing/plans.ts";

test("individual membership remains available for checkout", () => {
  assert.equal(isMembershipPlanId("individual"), true);
  assert.ok(getMembershipPlan("individual"));
  assert.equal(isMembershipCheckoutAvailable("individual"), true);
});

test("business plan cannot be newly purchased until organization entitlements exist", () => {
  assert.equal(isMembershipPlanId("business"), true);
  assert.ok(getMembershipPlan("business"));
  assert.equal(isMembershipCheckoutAvailable("business"), false);
});

test("unknown plan identifiers are never checkout-available", () => {
  for (const value of [null, undefined, "", "enterprise", 123, {}, "__proto__"]) {
    assert.equal(isMembershipCheckoutAvailable(value), false);
  }
});
