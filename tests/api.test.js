
import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../src/app.js";
import pool from "../src/config/database.js";

let createdTransferId = null;

// Remove the test transfer after all tests have finished.
after(async () => {
    try {
        if (createdTransferId !== null) {
            await pool.query(
                "DELETE FROM transfers WHERE id = $1",
                [createdTransferId]
            );
        }
    } finally {
        await pool.end();
    }
});

// Test 1: Health check.
test("GET /health returns status ok", async () => {
    const response = await request(app).get("/health");

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, {
        status: "ok",
    });
});

// Test 2: Reject an invalid transfer amount.
test("POST /transfers rejects amounts below $10", async () => {
    const response = await request(app)
        .post("/transfers")
        .send({
            customerId: 1,
            recipientId: 1,
            amount: 9,
        });

    assert.equal(response.status, 400);
    assert.equal(
        response.body.error,
        "Amount must be a number between $10 and $1,000."
    );
});

// Test 3: Reject a recipient belonging to another customer.
test("POST /transfers rejects another customer's recipient", async () => {
    const response = await request(app)
        .post("/transfers")
        .send({
            customerId: 1,
            recipientId: 3,
            amount: 100,
        });

    assert.equal(response.status, 400);
    assert.equal(
        response.body.error,
        "Recipient does not belong to this customer."
    );
});

// Test 4: Create a valid transfer.
test("POST /transfers creates a valid transfer", async () => {
    const response = await request(app)
        .post("/transfers")
        .send({
            customerId: 1,
            recipientId: 1,
            amount: 100,
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.transfer.amount, 100);
    assert.equal(response.body.transfer.fee, 3);
    assert.equal(response.body.transfer.total, 103);
    assert.equal(response.body.transfer.status, "PENDING");

    createdTransferId = response.body.transfer.id;
});

// Test 5: Retrieve the newly created transfer.
test("GET /transfers/:id retrieves a transfer", async () => {
    assert.ok(createdTransferId !== null);

    const response = await request(app)
        .get(`/transfers/${createdTransferId}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.transfer.id, createdTransferId);
});

// Test 6: Cancel the newly created transfer.
test("PATCH /transfers/:id/cancel cancels a pending transfer", async () => {
    assert.ok(createdTransferId !== null);

    const response = await request(app)
        .patch(`/transfers/${createdTransferId}/cancel`);

    assert.equal(response.status, 200);
    assert.equal(response.body.transfer.status, "CANCELLED");
});

// Test 7: Filter customer transfers by status.
test("GET /customers/:id/transfers filters by status", async () => {
    const response = await request(app)
        .get("/customers/1/transfers")
        .query({ status: "PAID" });

    assert.equal(response.status, 200);
    assert.ok(response.body.transfers.length > 0);

    for (const transfer of response.body.transfers) {
        assert.equal(transfer.status, "PAID");
    }
});
