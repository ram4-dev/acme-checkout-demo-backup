import assert from "node:assert/strict";
import { test } from "node:test";
import { finalPrice } from "./pricing.js";

// Checkout UI scenario: SAVE20 on a $100 cart (see issue reports from Report to Factory).

test("checkout SAVE20 on one hundred dollars", () => {
  assert.equal(finalPrice(100, 20), 80);
});
