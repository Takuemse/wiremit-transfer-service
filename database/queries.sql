
-- Wiremit Transfer Service
-- Required reporting queries

-- 1. Find PENDING transfers older than one hour.
-- Include the customer's and recipient's names.

SELECT
    t.id AS transfer_id,
    c.full_name AS customer_name,
    r.full_name AS recipient_name,
    t.amount,
    t.fee,
    t.total,
    t.status,
    t.created_at
FROM transfers t
JOIN customers c
    ON t.customer_id = c.id
JOIN recipients r
    ON t.recipient_id = r.id
   AND t.customer_id = r.customer_id
WHERE t.status = 'PENDING'
  AND t.created_at < CURRENT_TIMESTAMP - INTERVAL '1 hour'
ORDER BY t.created_at ASC;


-- 2. Calculate total transfer amounts and fees
-- per customer for the current calendar month.
-- Show customers with the highest transfer amount first.

SELECT
    c.id AS customer_id,
    c.full_name AS customer_name,
    SUM(t.amount) AS total_transfer_amount,
    SUM(t.fee) AS total_fees
FROM customers c
JOIN transfers t
    ON t.customer_id = c.id
WHERE t.created_at >= DATE_TRUNC('month', CURRENT_TIMESTAMP)
  AND t.created_at < DATE_TRUNC('month', CURRENT_TIMESTAMP) + INTERVAL '1 month'
GROUP BY c.id, c.full_name
ORDER BY total_transfer_amount DESC;


-- 3. Find customers who have never sent a transfer.

SELECT
    c.id AS customer_id,
    c.full_name AS customer_name,
    c.email
FROM customers c
WHERE NOT EXISTS (
    SELECT 1
    FROM transfers t
    WHERE t.customer_id = c.id
)
ORDER BY c.full_name;
