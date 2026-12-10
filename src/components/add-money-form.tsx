"use client";

import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { startFunding } from "@/lib/funding-actions";

const QUICK = [1000, 2000, 5000, 10000, 20000];
const MIN = 100;
const MAX = 500_000;

export function AddMoneyForm({ balance }: { balance: number }) {
    const [amount, setAmount] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const value = Number(amount) || 0;
    const ok = Number.isInteger(value) && value >= MIN && value <= MAX;

    function submit() {
        setError("");
        startTransition(async () => {
            const result = await startFunding({ amount: value });
            if (result?.error) setError(result.error);
        });
    }

    return (
        <div className="rounded-2xl border border-line bg-surface p-5">
            {error && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
                >
                    {error}
                </p>
            )}

            <label className="block">
                <span className="mb-1.5 flex justify-between text-sm font-medium">
                    Amount
                    <span className="font-normal text-muted">Balance {naira(balance)}</span>
                </span>
                <span className="relative block">
                    <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-3.5 grid place-items-center text-muted"
                    >
                        ₦
                    </span>
                    <input
                        inputMode="numeric"
                        placeholder="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        className="min-h-12 w-full rounded-xl border border-line bg-cream pl-8 pr-3.5 outline-none focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-burgundy/30"
                    />
                </span>
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
                {QUICK.map((q) => (
                    <button
                        key={q}
                        type="button"
                        onClick={() => setAmount(String(q))}
                        className="rounded-full bg-soft px-3.5 py-1.5 text-sm font-semibold"
                    >
                        ₦{q.toLocaleString("en-NG")}
                    </button>
                ))}
            </div>

            {amount && !ok && (
                <p className="mt-2 text-sm text-danger">
                    Enter an amount between ₦100 and ₦500,000.
                </p>
            )}
            {ok && (
                <p className="mt-3 text-sm text-muted">
                    Your balance will be {naira(balance + value * 100)} once the payment is confirmed.
                </p>
            )}

            <button
                type="button"
                disabled={!ok || pending}
                onClick={submit}
                className="mt-6 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-50"
            >
                {pending ? "Starting payment…" : "Continue to payment"}
            </button>
        </div>
    );
}