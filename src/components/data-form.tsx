"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { buyData } from "@/lib/purchase-actions";
import { NETWORKS, isValidPhone, newKey } from "@/lib/purchase-helpers";
import type { DataPlan } from "@/lib/types";
import { CheckIcon } from "./icons";

const inputClass =
    "min-h-12 w-full rounded-xl border border-line bg-cream px-3.5 outline-none focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-burgundy/30";

export function DataForm({
    plans,
    balance,
}: {
    plans: DataPlan[];
    balance: number;
}) {
    const [network, setNetwork] = useState(
        NETWORKS.find((n) => plans.some((p) => p.network === n.id))?.id ?? "mtn",
    );
    const [planId, setPlanId] = useState("");
    const [phone, setPhone] = useState("");
    const [step, setStep] = useState<"form" | "review">("form");
    const [key, setKey] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    if (plans.length === 0) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                No data plans are available right now. Please check back soon.
            </p>
        );
    }

    const networkPlans = plans.filter((p) => p.network === network);
    const plan = plans.find((p) => p.id === planId);
    const price = plan?.price ?? 0;
    const phoneOk = isValidPhone(phone);
    const tooMuch = price > balance;
    const canContinue = Boolean(plan) && phoneOk && !tooMuch;
    const networkLabel = NETWORKS.find((n) => n.id === network)?.label ?? "";

    function review() {
        setKey(newKey()); // a fresh key for each new set of details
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
            const result = await buyData({ planId, phone, key });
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
                        {NETWORKS.map((n) => {
                            const available = plans.some((p) => p.network === n.id);
                            return (
                                <button
                                    key={n.id}
                                    type="button"
                                    disabled={!available}
                                    aria-pressed={network === n.id}
                                    onClick={() => {
                                        setNetwork(n.id);
                                        setPlanId("");
                                    }}
                                    className={`min-h-11 rounded-xl border text-sm font-semibold disabled:opacity-40 ${network === n.id
                                            ? "border-burgundy bg-burgundy text-cream"
                                            : "border-line bg-cream"
                                        }`}
                                >
                                    {n.label}
                                </button>
                            );
                        })}
                    </div>

                    <p className="mb-2 text-sm font-medium">Plan</p>
                    <div role="radiogroup" aria-label="Data plan" className="mb-5 space-y-2">
                        {networkPlans.map((p) => {
                            const selected = p.id === planId;
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => setPlanId(p.id)}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left ${selected ? "border-burgundy bg-soft" : "border-line bg-cream"
                                        }`}
                                >
                                    <span className="font-semibold">{p.name}</span>
                                    <span className="flex items-center gap-2 font-semibold tabular-nums">
                                        {naira(p.price)}
                                        {selected && <CheckIcon className="size-4 text-burgundy" />}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <label className="block">
                        <span className="mb-1.5 flex justify-between text-sm font-medium">
                            Phone number
                            <span className="font-normal text-muted">Balance {naira(balance)}</span>
                        </span>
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

                    {plan && tooMuch && (
                        <p className="mt-3 text-sm text-danger">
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
                            ["Plan", plan?.name ?? ""],
                            ["Phone number", phone],
                            ["Price", naira(price)],
                            ["Balance after", naira(balance - price)],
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
                        {pending ? "Paying…" : `Confirm and pay ${naira(price)}`}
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