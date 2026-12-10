"use client";

import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { completeMockPayment } from "@/lib/mock-payments";

type Outcome = "success" | "failed" | "wrong_amount";

export function MockCheckout({ id, amount }: { id: string; amount: number }) {
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    function run(outcome: Outcome) {
        setError("");
        startTransition(async () => {
            const result = await completeMockPayment({ id, outcome });
            if (result?.error) setError(result.error);
        });
    }

    return (
        <div className="rounded-2xl border-2 border-dashed border-burgundy bg-surface p-6">
            <p className="mb-4 rounded-xl bg-wait-bg px-3.5 py-2.5 text-sm font-medium text-wait">
                Test mode. This page stands in for the payment provider, and no real
                money moves.
            </p>

            <h1 className="text-xl font-bold tracking-tight">Pay Gbam</h1>
            <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{naira(amount)}</p>

            {error && (
                <p
                    role="alert"
                    className="mt-4 rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
                >
                    {error}
                </p>
            )}

            <button
                type="button"
                disabled={pending}
                onClick={() => run("success")}
                className="mt-6 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-60"
            >
                {pending ? "Processing…" : `Pay ${naira(amount)}`}
            </button>
            <button
                type="button"
                disabled={pending}
                onClick={() => run("failed")}
                className="mt-3 min-h-12 w-full rounded-xl border border-line font-semibold disabled:opacity-60"
            >
                Make the payment fail
            </button>
            <button
                type="button"
                disabled={pending}
                onClick={() => run("wrong_amount")}
                className="mt-4 w-full py-2 text-sm font-semibold text-muted underline disabled:opacity-60"
            >
                Report a wrong amount (tests our safety check)
            </button>
        </div>
    );
}