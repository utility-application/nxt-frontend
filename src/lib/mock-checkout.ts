export function mockCheckoutEnabled() {
    return (
        process.env.NODE_ENV !== "production" &&
        process.env.ENABLE_MOCK_CHECKOUT === "true"
    );
}