
-- Wiremit Transfer Service
-- Database schema

CREATE TABLE customers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE recipients (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_recipients_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT,

    -- Allows transfers to verify recipient ownership.
    CONSTRAINT uq_recipients_customer_id
        UNIQUE (customer_id, id)
);

CREATE TABLE transfers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    fee NUMERIC(10, 2) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_transfers_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT,

    -- Ensures the recipient belongs to this customer.
    CONSTRAINT fk_transfers_recipient
        FOREIGN KEY (customer_id, recipient_id)
        REFERENCES recipients(customer_id, id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_transfer_amount
        CHECK (amount BETWEEN 10.00 AND 1000.00),

    CONSTRAINT chk_transfer_fee
        CHECK (fee >= 2.00),

    CONSTRAINT chk_transfer_total
        CHECK (total = amount + fee),

    CONSTRAINT chk_transfer_status
        CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED'))
);

-- Indexes for common API queries.
CREATE INDEX idx_transfers_customer_created
    ON transfers(customer_id, created_at DESC);

CREATE INDEX idx_transfers_status_created
    ON transfers(status, created_at);
