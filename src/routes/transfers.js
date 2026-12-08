import { Router } from "express";
import pool from "../config/database.js";
import { calculateFee } from "../services/fee-calculator.js";



function validateTransferInput(body) {
    if (
        body === null ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return "Request body must be a JSON object.";
    }

    const { customerId, recipientId, amount } = body;

    if (!Number.isInteger(customerId) || customerId <= 0) {
        return "customerId must be a positive integer.";
    }

    if (!Number.isInteger(recipientId) || recipientId <= 0) {
        return "recipientId must be a positive integer.";
    }

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount < 10 ||
        amount > 1000
    ) {
        return "Amount must be a number between $10 and $1,000.";
    }

    if (Math.round(amount * 100) !== amount * 100) {
        return "Amount cannot have more than two decimal places.";
    }

    const allowedFields = ["customerId", "recipientId", "amount"];

    if (Object.keys(body).some((field) => !allowedFields.includes(field))) {
        return "Request contains unsupported fields.";
    }

    return null;
}


const router = Router();

router.post("/", async (req, res) => {
    // 1. Validate the request body.
    const validationError = validateTransferInput(req.body);

    if (validationError) {
        return res.status(400).json({
            error: validationError,
        });
    }

    const { customerId, recipientId, amount } = req.body;

    try {
        // 2. Check whether the customer exists.
        const customerResult = await pool.query(
            "SELECT id FROM customers WHERE id = $1",
            [customerId]
        );

        if (customerResult.rows.length === 0) {
            return res.status(400).json({
                error: "Customer does not exist.",
            });
        }

        // 3. Check whether the recipient belongs to this customer.
        const recipientResult = await pool.query(
            "SELECT id FROM recipients WHERE id = $1 AND customer_id = $2",
            [recipientId, customerId]
        );

        if (recipientResult.rows.length === 0) {
            return res.status(400).json({
                error: "Recipient does not belong to this customer.",
            });
        }

        // 4. Calculate the fee and total.
        const fee = calculateFee(amount);
        const total = (Math.round(amount * 100) + Math.round(fee * 100)) / 100;

        // 5. Save the transfer in the database.
        const result = await pool.query(
            `INSERT INTO transfers
                (customer_id, recipient_id, amount, fee, total, status)
             VALUES ($1, $2, $3, $4, $5, 'PENDING')
             RETURNING id, customer_id, recipient_id, amount, fee, total, status, created_at`,
            [customerId, recipientId, amount, fee, total]
        );

        // 6. Return the newly created transfer.
        const transfer = result.rows[0];

        return res.status(201).json({
            message: "Transfer created successfully.",
            transfer: {
                ...transfer,
                amount: Number(transfer.amount),
                fee: Number(transfer.fee),
                total: Number(transfer.total),
            },
        });
    } catch (error) {
        console.error("Failed to create transfer:", error.message);

        return res.status(500).json({
            error: "An unexpected error occurred while creating the transfer.",
        });
    }
});

export default router;


router.get("/:id", async (req, res) => {
    const transferId = Number(req.params.id);

    // Validate the transfer ID.
    if (!Number.isInteger(transferId) || transferId <= 0) {
        return res.status(400).json({
            error: "Transfer ID must be a positive integer.",
        });
    }

    try {
        // Find the transfer in PostgreSQL.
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
             WHERE id = $1`,
            [transferId]
        );

        // Return 404 if the transfer does not exist.
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Transfer not found.",
            });
        }

        const transfer = result.rows[0];

        return res.status(200).json({
            transfer: {
                ...transfer,
                amount: Number(transfer.amount),
                fee: Number(transfer.fee),
                total: Number(transfer.total),
            },
        });
    } catch (error) {
        console.error("Failed to retrieve transfer:", error.message);

        return res.status(500).json({
            error: "An unexpected error occurred while retrieving the transfer.",
        });
    }
});


router.patch("/:id/cancel", async (req, res) => {
    const transferId = Number(req.params.id);

    // Validate the transfer ID.
    if (!Number.isInteger(transferId) || transferId <= 0) {
        return res.status(400).json({
            error: "Transfer ID must be a positive integer.",
        });
    }

    try {
        // Cancel the transfer only if it is still PENDING.
        const result = await pool.query(
            `UPDATE transfers
             SET status = 'CANCELLED'
             WHERE id = $1 AND status = 'PENDING'
             RETURNING id, customer_id, recipient_id, amount, fee, total, status, created_at`,
            [transferId]
        );

        // Cancellation succeeded.
        if (result.rows.length > 0) {
            const transfer = result.rows[0];

            return res.status(200).json({
                message: "Transfer cancelled successfully.",
                transfer: {
                    ...transfer,
                    amount: Number(transfer.amount),
                    fee: Number(transfer.fee),
                    total: Number(transfer.total),
                },
            });
        }

        // The update found no PENDING transfer. Check whether it exists.
        const existingTransfer = await pool.query(
            "SELECT id, status FROM transfers WHERE id = $1",
            [transferId]
        );

        if (existingTransfer.rows.length === 0) {
            return res.status(404).json({
                error: "Transfer not found.",
            });
        }

        return res.status(409).json({
            error: `Transfer cannot be cancelled because its status is ${existingTransfer.rows[0].status}.`,
        });
    } catch (error) {
        console.error("Failed to cancel transfer:", error.message);

        return res.status(500).json({
            error: "An unexpected error occurred while cancelling the transfer.",
        });
    }
});

export default router;
