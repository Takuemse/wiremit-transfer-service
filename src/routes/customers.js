
import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

const ALLOWED_STATUSES = ["PENDING", "PAID", "FAILED", "CANCELLED"];

router.get("/:id/transfers", async (req, res) => {
    const customerId = Number(req.params.id);
    const status = req.query.status;

    // Validate the customer ID.
    if (!Number.isInteger(customerId) || customerId <= 0) {
        return res.status(400).json({
            error: "Customer ID must be a positive integer.",
        });
    }

    // Validate the optional status filter.
    if (status && !ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
            error: "Invalid status. Use PENDING, PAID, FAILED, or CANCELLED.",
        });
    }

    try {
        // Check whether the customer exists.
        const customerResult = await pool.query(
            "SELECT id FROM customers WHERE id = $1",
            [customerId]
        );

        if (customerResult.rows.length === 0) {
            return res.status(404).json({
                error: "Customer not found.",
            });
        }

        // Retrieve transfers, optionally filtered by status.
        const result = await pool.query(
            `SELECT
                id,
                customer_id,
                recipient_id,
                amount,
                fee,
                total,
                status,
                created_at
             FROM transfers
             WHERE customer_id = $1
               AND ($2::text IS NULL OR status = $2)
             ORDER BY created_at DESC`,
            [customerId, status || null]
        );

        const transfers = result.rows.map((transfer) => ({
            ...transfer,
            amount: Number(transfer.amount),
            fee: Number(transfer.fee),
            total: Number(transfer.total),
        }));

        return res.status(200).json({
            customerId,
            count: transfers.length,
            transfers,
        });
    } catch (error) {
        console.error("Failed to retrieve customer transfers:", error.message);

        return res.status(500).json({
            error: "An unexpected error occurred while retrieving customer transfers.",
        });
    }
});

export default router;
