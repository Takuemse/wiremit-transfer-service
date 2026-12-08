
import express from "express";
import healthRouter from "./routes/health.js";
import transfersRouter from "./routes/transfers.js";
import customersRouter from "./routes/customers.js";

const app = express();

// Allow the API to understand JSON request bodies.
app.use(express.json());

// Register API routes.
app.use("/health", healthRouter);
app.use("/transfers", transfersRouter);
app.use("/customers", customersRouter);

export default app;
