"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { buyCable, verifyCard } from "@/lib/purchase-actions";
import { newKey } from "@/lib/purchase-helpers";
import type { CablePlan } from "@/lib/types";
import { CheckIcon } from "./icons";

const PROVIDERS = [
    { id: "dstv", label: "DStv" },
    { id: "gotv", label: "GOtv" },
    { id: "startimes", label: "StarTimes" },
];

type Info = {
    customerName: string;
    currentPlan: string;
    dueDate: string;
    renewalAmount: number;
};

const inputClass =
    "min-h-12 w-full rounded-xl border border-line bg-cream px-3.5 outline-none focus-visible:border-burgundy focus-visible:ring-2 focus-visible:ring-burgundy/30";

function dueLabel(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-NG", {
        timeZone: "UTC",
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function CableForm({
    plans,
    balance,
}: {
    plans: CablePlan[];
    balance: number;
}) {
    const [provider, setProvider] = useState("dstv");
    const [card, setCard] = useState("");
    const [step, setStep] = useState<"card" | "choose" | "review">("card");
    const [info, setInfo] = useState<Info | null>(null);
    const [action, setAction] = useState<"renew" | "change">("renew");
    const [planId, setPlanId] = useState("");
    const [key, setKey] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    const providerLabel = PROVIDERS.find((p) => p.id === provider)?.label ?? "";
    const providerPlans = plans.filter((p) => p.provider === provider);
    const plan = providerPlans.find((p) => p.id === planId);
    const cardOk = /^\d{10,11}$/.test(card);

    const amount = action === "renew" ? (info?.renewalAmount ?? 0) : (plan?.price ?? 0);
    const tooMuch = amount > balance;
    const chosen = action === "renew" ? Boolean(info) : Boolean(plan);
    const planName = action === "renew" ? (info?.currentPlan ?? "") : (plan?.name ?? "");

    function check() {
        setError("");
        startTransition(async () => {
            const result = await verifyCard({ provider, smartcard: card });
            if ("error" in result) {
                setError(result.error);
                return;
            }
            setInfo(result);
            setAction("renew");
            setPlanId("");
            setStep("choose");
        });
    }

    function review() {
        setKey(newKey()); // a fresh key for each new set of details
        setError("");
        setStep("review");
    }

    function confirm() {
        setError("");
        startTransition(async () => {
            const result = await buyCable({
                provider,
                smartcard: card,
                action,
                planId,
                expectedAmount: amount,
                key,
            });
            if (result?.error) {
                setError(result.error);
                if (result.priceChanged) setStep("card");
            }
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

            {step === "card" && (
                <>
                    <p className="mb-2 text-sm font-medium">TV provider</p>
                    <div role="group" aria-label="TV provider" className="mb-5 grid grid-cols-3 gap-2">
                        {PROVIDERS.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                aria-pressed={provider === p.id}
                                onClick={() => setProvider(p.id)}
                                className={`min-h-11 rounded-xl border text-sm font-semibold ${provider === p.id
                                        ? "border-burgundy bg-burgundy text-cream"
                                        : "border-line bg-cream"
                                    }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>

                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium">Smartcard number</span>
                        <input
                            inputMode="numeric"
                            placeholder="e.g. 1234567890"
                            value={card}
                            onChange={(e) => setCard(e.target.value.replace(/\D/g, "").slice(0, 11))}
                            className={inputClass}
                        />
                        {card && !cardOk && (
                            <span className="mt-1 block text-sm text-danger">
                                A smartcard number has 10 or 11 digits.
                            </span>
                        )}
                    </label>

                    <button
                        type="button"
                        disabled={!cardOk || pending}
                        onClick={check}
                        className="mt-6 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-50"
                    >
                        {pending ? "Checking smartcard…" : "Check smartcard"}
                    </button>
                </>
            )}

            {step === "choose" && info && (
                <>
                    <div className="mb-5 rounded-xl bg-soft px-4 py-3.5">
                        <p className="text-lg font-bold">{info.customerName}</p>
                        <p className="text-sm text-muted">
                            {providerLabel} {info.currentPlan}
                            {info.dueDate ? `, due ${dueLabel(info.dueDate)}` : ""}
                        </p>
                    </div>

                    <p className="mb-2 text-sm font-medium">What would you like to do?</p>
                    <div role="radiogroup" aria-label="Action" className="mb-4 space-y-2">
                        {(
                            [
                                ["renew", `Renew ${info.currentPlan}`, naira(info.renewalAmount)],
                                ["change", "Change bouquet", ""],
                            ] as const
                        ).map(([id, label, price]) => {
                            const selected = action === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => setAction(id)}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left ${selected ? "border-burgundy bg-soft" : "border-line bg-cream"
                                        }`}
                                >
                                    <span className="font-semibold">{label}</span>
                                    <span className="flex items-center gap-2 font-semibold tabular-nums">
                                        {price}
                                        {selected && <CheckIcon className="size-4 text-burgundy" />}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {action === "change" && (
                        <div role="radiogroup" aria-label="Bouquet" className="mb-4 space-y-2">
                            {providerPlans.length === 0 && (
                                <p className="text-sm text-muted">
                                    No bouquets are available for {providerLabel} right now.
                                </p>
                            )}
                            {providerPlans.map((p) => {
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
                    )}

                    <p className="text-sm text-muted">Balance {naira(balance)}</p>
                    {chosen && tooMuch && (
                        <p className="mt-2 text-sm text-danger">
                            That’s more than your balance.{" "}
                            <Link href="/add-money" className="font-semibold underline">
                                Add money
                            </Link>
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={!chosen || tooMuch}
                        onClick={review}
                        className="mt-5 min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-50"
                    >
                        Continue
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setError("");
                            setStep("card");
                        }}
                        className="mt-3 w-full py-2 font-semibold text-burgundy"
                    >
                        Not your smartcard? Start again
                    </button>
                </>
            )}

            {step === "review" && info && (
                <>
                    <h2 className="mb-3 text-lg font-semibold">Check your details</h2>
                    <div className="mb-4 rounded-xl bg-soft px-4 py-3.5">
                        <p className="text-lg font-bold">{info.customerName}</p>
                        <p className="text-sm text-muted">Smartcard {card}</p>
                    </div>

                    <dl className="mb-5">
                        {[
                            ["Provider", providerLabel],
                            ["Bouquet", planName],
                            ["Type", action === "renew" ? "Renewal" : "Change of bouquet"],
                            ["Price", naira(amount)],
                            ["Balance after", naira(balance - amount)],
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
                        {pending ? "Paying…" : `Confirm and pay ${naira(amount)}`}
                    </button>
                    <button
                        type="button"
                        disabled={pending}
                        onClick={() => {
                            setError("");
                            setStep("choose");
                        }}
                        className="mt-3 w-full py-2 font-semibold text-burgundy disabled:opacity-60"
                    >
                        Go back
                    </button>
                </>
            )}
        </div>
    );
}