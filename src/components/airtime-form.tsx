"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { buyAirtime } from "@/lib/purchase-actions";

const NETWORKS = [
    { id: "mtn", label: "MTN" },
    { id: "airtel", label: "Airtel" },
    { id: "glo", label: "Glo" },
    { id: "9mobile", label: "9mobile" },
];
const QUICK = [100, 200, 500, 1000, 2000];

function newKey() {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const inputClass =
    "min-h-12 w-full rounded-xl border border-line bg-cream px-3.5 outline-none focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-burgundy/30";

export function AirtimeForm({ balance }: { balance: number }) {
    const [network, setNetwork] = useState("mtn");
    const [phone, setPhone] = useState("");
    const [amount, setAmount] = useState("");
    const [step, setStep] = useState<"form" | "review">("form");
    const [key, setKey] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const value = Number(amount) || 0;
    const digits = phone.replace(/[\s-]/g, "");
    const phoneOk = /^(?:\+234|234|0)[789][01]\d{8}$/.test(digits);
    const amountOk = Number.isInteger(value) && value >= 50 && value <= 50_000;
    const tooMuch = amountOk && value * 100 > balance;
    const canContinue = phoneOk && amountOk && !tooMuch;
    const networkLabel = NETWORKS.find((n) => n.id === network)?.label ?? "";

    function review() {
        setKey(newKey());
        setError("");
        setStep("review");
    }

    function edit() {
        setError("");
        setStep("form");
    }

    function confirm() {
        setError("");
        startTransition(async () => {
            const result = await buyAirtime({ network, phone, amount: value, key });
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

            {step === "form" ? (
                <>
                    <p className="mb-2 text-sm font-medium">Network</p>
                    <div role="group" aria-label="Network" className="mb-5 grid grid-cols-4 gap-2">
                        {NETWORKS.map((n) => (
                            <button
                                key={n.id}
                                type="button"
                                aria-pressed={network === n.id}
                                onClick={() => setNetwork(n.id)}
                                className={`min-h-11 rounded-xl border text-sm font-semibold ${network === n.id
                                    ? "border-burgundy bg-burgundy text-cream"
                                    : "border-line bg-cream"
                                    }`}
                            >
                                {n.label}
                            </button>
                        ))}
                    </div>

                    <label className="mb-5 block">
                        <span className="mb-1.5 block text-sm font-medium">Phone number</span>
                        <input
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="0801 234 5678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className={inputClass}
                        />
                        {phone && !phoneOk && (
                            <span className="mt-1 block text-sm text-danger">
                                Enter a valid Nigerian phone number.
                            </span>
                        )}
                    </label>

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
                                onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 5))}
                                className={`${inputClass} pl-8`}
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

                    {amount && !amountOk && (
                        <p className="mt-2 text-sm text-danger">
                            Enter an amount between ₦50 and ₦50,000.
                        </p>
                    )}
                    {tooMuch && (
                        <p className="mt-2 text-sm text-danger">
                            That’s more than your balance.{" "}
                            <Link href="/add-money" className="font-semibold underline">
                                Add money
                            </Link>
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={!canContinue}
                        onClick={review}
                        className="mt-6 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-50"
                    >
                        Continue
                    </button>
                </>
            ) : (
                <>
                    <h2 className="mb-1 text-lg font-semibold">Check your details</h2>
                    <dl className="mb-5">
                        {[
                            ["Network", networkLabel],
                            ["Phone number", phone],
                            ["Amount", naira(value * 100)],
                            ["Balance after", naira(balance - value * 100)],
                        ].map(([label, text]) => (
                            <div
                                key={label}
                                className="flex justify-between gap-4 border-t border-line py-3 first:border-t-0"
                            >
                                <dt className="text-muted">{label}</dt>
                                <dd className="font-medium">{text}</dd>
                            </div>
                        ))}
                    </dl>

                    <button
                        type="button"
                        disabled={pending}
                        onClick={confirm}
                        className="min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-60"
                    >
                        {pending ? "Paying…" : `Confirm and pay ${naira(value * 100)}`}
                    </button>
                    <button
                        type="button"
                        disabled={pending}
                        onClick={edit}
                        className="mt-3 w-full py-2 font-semibold text-burgundy disabled:opacity-60"
                    >
                        Edit details
                    </button>
                </>
            )}
        </div>
    );
}