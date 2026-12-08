import { test } from "node:test";
import assert from "node:assert/strict";

import { calculateFee } from "../src/services/fee-calculator.js";

test("calculates the minimum fee for $10", () => {
    assert.equal(calculateFee(10), 2);
});

test("calculates the minimum fee for $50", () => {
    assert.equal(calculateFee(50), 2);
});

test("calculates the minimum fee for $66.67", () => {
    assert.equal(calculateFee(66.67), 2);
});

test("calculates a 3% fee for $100", () => {
    assert.equal(calculateFee(100), 3);
});

test("calculates a 3% fee for $1,000", () => {
    assert.equal(calculateFee(1000), 30);
});

test("rejects amounts below $10", () => {
    assert.throws(() => calculateFee(9));
});

test("rejects amounts above $1,000", () => {
    assert.throws(() => calculateFee(1001));
});