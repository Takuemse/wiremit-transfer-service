const MINIMUM_FEE_CENTS = 200;
const FEE_PERCENTAGE = 3;

export function calculateFee(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) {
        throw new Error("Amount must be a valid number.");
    }

    if (amount < 10 || amount > 1000) {
        throw new Error("Amount must be between $10 and $1,000.");
    }

    const amountCents = Math.round(amount * 100);

    const calculatedFeeCents = Math.round(
        (amountCents * FEE_PERCENTAGE) / 100
    );

    const finalFeeCents = Math.max(
        calculatedFeeCents,
        MINIMUM_FEE_CENTS
    );

    return finalFeeCents / 100;
}