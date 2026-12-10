"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { buyElectricity, verifyMeter } from "@/lib/purchase-actions";
import { newKey } from "@/lib/purchase-helpers";

type Disco = { id: string; name: string };

const QUICK = [1000, 2000, 5000, 10000];
const MIN = 500;
const MAX = 200_000;

const inputClass =
    "min-h-12 w-full rounded-xl border border-line bg-cream px-3.5 outline-none focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-burgundy/30";

export function ElectricityForm({
    discos,
    balance,
}: {
    discos: Disco[];
    balance: number;
}) {
    const [disco, setDisco] = useState("");
    const [meterType, setMeterType] = useState<"prepaid" | "postpaid">("prepaid");
    const [meter, setMeter] = useState("");
    const [amount, setAmount] = useState("");
    const [step, setStep] = useState<"form" | "review">("form");
    const [customer, setCustomer] = useState({ name: "", address: "" });
    const [key, setKey] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const value = Number(amount) || 0;
    const meterOk = /^\d{10,13}$/.test(meter);
    const amountOk = Number.isInteger(value) && value >= MIN && value <= MAX;
    const tooMuch = amountOk && value * 100 > balance;
    const canVerify = Boolean(disco) && meterOk && amountOk && !tooMuch;
    const discoName = discos.find((d) => d.id === disco)?.name ?? "";

    function verify() {
        setError("");
        startTransition(async () => {
            const result = await verifyMeter({ disco, meterNumber: meter, meterType });
            if ("error" in result) {
                setError(result.error);
                return;
            }
            setCustomer({ name: result.customerName, address: result.address });
            setKey(newKey()); // a fresh key for each verified set of details
            setStep("review");
        });
    }

    function edit() {
        setError("");
        setStep("form");
    }

    function confirm() {
        setError("");
        startTransition(async () => {
            const result = await buyElectricity({
                disco,
                meterNumber: meter,
                meterType,
                amount: value,
                key,
            });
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
                    <label className="mb-5 block">
                        <span className="mb-1.5 block text-sm font-medium">Electricity company</span>
                        <select
                            value={disco}
                            onChange={(e) => setDisco(e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Choose your company</option>
                            {discos.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <p className="mb-2 text-sm font-medium">Meter type</p>
                    <div role="group" aria-label="Meter type" className="mb-5 grid grid-cols-2 gap-2">
                        {(["prepaid", "postpaid"] as const).map((type) => (
                            <button
                                key={type}
                                type="button"
                                aria-pressed={meterType === type}
                                onClick={() => setMeterType(type)}
                                className={`min-h-11 rounded-xl border text-sm font-semibold capitalize ${meterType === type
                                        ? "border-burgundy bg-burgundy text-cream"
                                        : "border-line bg-cream"
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    <label className="mb-5 block">
                        <span className="mb-1.5 block text-sm font-medium">Meter number</span>
                        <input
                            inputMode="numeric"
                            placeholder="e.g. 12345678901"
                            value={meter}
                            onChange={(e) => setMeter(e.target.value.replace(/\D/g, "").slice(0, 13))}
                            className={inputClass}
                        />
                        {meter && !meterOk && (
                            <span className="mt-1 block text-sm text-danger">
                                A meter number has 10 to 13 digits.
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
                                onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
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
                            Enter an amount between ₦500 and ₦200,000.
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
                        disabled={!canVerify || pending}
                        onClick={verify}
                        className="mt-6 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-50"
                    >
                        {pending ? "Checking meter…" : "Verify meter"}
                    </button>
                </>
            ) : (
                <>
                    <h2 className="mb-3 text-lg font-semibold">Is this the right meter?</h2>
                    <div className="mb-4 rounded-xl bg-soft px-4 py-3.5">
                        <p className="text-lg font-bold">{customer.name}</p>
                        <p className="text-sm text-muted">{customer.address}</p>
                    </div>

                    <dl className="mb-5">
                        {[
                            ["Company", discoName],
                            ["Meter type", meterType === "prepaid" ? "Prepaid" : "Postpaid"],
                            ["Meter number", meter],
                            ["Amount", naira(value * 100)],
                            ["Balance after", naira(balance - value * 100)],
                        ].map(([label, text]) => (
                            <div
                                key={label}
                                className="flex justify-between gap-4 border-t border-line py-3 first:border-t-0"
                            >
                                <dt className="text-muted">{label}</dt>
                                <dd className="text-right font-medium">{text}</dd>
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
                        Not my meter? Edit details
                    </button>
                </>
            )}
        </div>
    );
}