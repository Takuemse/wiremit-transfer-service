
-- Wiremit Transfer Service
-- Sample data for development and demonstration

BEGIN;

INSERT INTO customers (id, full_name, email)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 'Alice Johnson', 'alice@example.com'),
    (2, 'Brian Moyo', 'brian@example.com'),
    (3, 'Carol Ndlovu', 'carol@example.com'),
    (4, 'David Mupfumi', 'david@example.com');

INSERT INTO recipients (id, customer_id, full_name, account_number)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 1, 'John Smith', 'ACC10001'),
    (2, 1, 'Mary Brown', 'ACC10002'),
    (3, 2, 'Peter Dube', 'ACC20001'),
    (4, 3, 'Grace Ncube', 'ACC30001');

INSERT INTO transfers
    (id, customer_id, recipient_id, amount, fee, total, status, created_at)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 1, 1, 100.00, 3.00, 103.00, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
    (2, 1, 2, 50.00, 2.00, 52.00, 'PAID', CURRENT_TIMESTAMP - INTERVAL '2 days'),
    (3, 1, 1, 200.00, 6.00, 206.00, 'FAILED', CURRENT_TIMESTAMP - INTERVAL '5 days'),
    (4, 1, 2, 10.00, 2.00, 12.00, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
    (5, 2, 3, 500.00, 15.00, 515.00, 'PAID', CURRENT_TIMESTAMP - INTERVAL '1 day'),
    (6, 2, 3, 75.00, 2.25, 77.25, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
    (7, 2, 3, 1000.00, 30.00, 1030.00, 'CANCELLED', CURRENT_TIMESTAMP - INTERVAL '7 days'),
    (8, 3, 4, 66.67, 2.00, 68.67, 'PENDING', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
    (9, 3, 4, 250.00, 7.50, 257.50, 'PAID', CURRENT_TIMESTAMP - INTERVAL '10 days'),
    (10, 3, 4, 150.00, 4.50, 154.50, 'FAILED', CURRENT_TIMESTAMP - INTERVAL '20 days');

-- Synchronize identity sequences with the manually inserted IDs.
SELECT setval(
    pg_get_serial_sequence('customers', 'id'),
    (SELECT MAX(id) FROM customers)
);

SELECT setval(
    pg_get_serial_sequence('recipients', 'id'),
    (SELECT MAX(id) FROM recipients)
);

SELECT setval(
    pg_get_serial_sequence('transfers', 'id'),
    (SELECT MAX(id) FROM transfers)
);

COMMIT;
