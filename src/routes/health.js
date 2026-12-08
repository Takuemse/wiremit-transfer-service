
import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

router.get("/", async (req, res) => {
    try {
        // Ask PostgreSQL to run a simple query.
        await pool.query("SELECT 1");

        return res.status(200).json({
            status: "ok",
        });
    } catch (error) {
        console.error("Health check failed:", error.message);

        return res.status(503).json({
            status: "error",
            message: "Database is unavailable",
        });
    }
});

export default router;
