import Link from "next/link";
import { dateTimeLabel, naira } from "@/lib/format";
import type { Funding } from "@/lib/types";
import { AutoRefresh } from "./auto-refresh";
import { CheckIcon, ClockIcon, CrossIcon } from "./icons";

function describe(f: Funding) {
    switch (f.status) {
        case "success":
            return {
                Icon: CheckIcon,
                headline: "Money added",
                text: "Your wallet has been topped up.",
            };
        case "failed":
            return {
                Icon: CrossIcon,
                headline: "Payment failed",
                text: "The payment didn’t go through. Nothing was added to your wallet.",
            };
        case "review":
            return {
                Icon: ClockIcon,
                headline: "We’re checking this payment",
                text: "We need to confirm this payment before adding the money. Nothing has been added yet. If you were charged, we’ll sort it out.",
            };
        default:
            return {
                Icon: ClockIcon,
                headline: "Waiting for payment",
                text: "We’re waiting for the payment provider to confirm. This page updates by itself. If you didn’t finish paying, you can start again.",
            };
    }
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex justify-between gap-4 border-t border-line py-3 first:border-t-0">
            <dt className="text-muted">{label}</dt>
            <dd className="break-words text-right font-medium">{children}</dd>
        </div>
    );
}

export function FundingStatus({
    f,
    balance,
}: {
    f: Funding;
    balance: number | null;
}) {
    const { Icon, headline, text } = describe(f);

    return (
        <>
            <AutoRefresh active={f.status === "pending"} />

            <header className="rounded-b-[2rem] bg-burgundy px-6 pb-8 pt-[calc(2rem+env(safe-area-inset-top))] text-center text-cream">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-cream/15">
                    <Icon className="size-8" />
                </div>
                <h1 className="mt-4 text-2xl font-bold tracking-tight">{headline}</h1>
                <p className="mt-4 text-5xl font-bold tracking-tight tabular-nums">
                    {naira(f.amount)}
                </p>
                <p className="mx-auto mt-3 max-w-xs text-sm opacity-90">{text}</p>
            </header>

            <section className="mx-4 mt-4 rounded-2xl border border-line bg-surface px-5 py-2">
                <dl>
                    <Row label="Amount">{naira(f.amount)}</Row>
                    {f.status === "success" && balance !== null && (
                        <Row label="New balance">{naira(balance)}</Row>
                    )}
                    <Row label="Date">{dateTimeLabel(f.created_at)}</Row>
                    <Row label="Reference">
                        <span className="break-all">{f.id}</span>
                    </Row>
                </dl>
            </section>

            <div className="mx-4 mt-4 space-y-3">
                {(f.status === "failed" || f.status === "pending") && (
                    <Link
                        href="/add-money"
                        className="flex min-h-12 items-center justify-center rounded-full bg-burgundy font-semibold text-cream"
                    >
                        {f.status === "failed" ? "Try again" : "Start again"}
                    </Link>
                )}
                <Link
                    href="/"
                    className={`flex min-h-12 items-center justify-center rounded-full font-semibold ${f.status === "success"
                            ? "bg-burgundy text-cream"
                            : "border border-line text-burgundy"
                        }`}
                >
                    {f.status === "success" ? "Done" : "Back to wallet"}
                </Link>
            </div>
        </>
    );
}