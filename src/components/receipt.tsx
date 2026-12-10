import Link from "next/link";
import { dateTimeLabel, naira } from "@/lib/format";
import { titleFor, wasNeverCharged } from "@/lib/transactions";
import type { Transaction } from "@/lib/types";
import { AutoRefresh } from "./auto-refresh";
import { CopyButton } from "./copy-button";
import { CheckIcon, ClockIcon, CrossIcon, UndoIcon } from "./icons";

function describe(t: Transaction) {
    if (t.status === "success") {
        return { Icon: CheckIcon, headline: "Successful", text: `${titleFor(t)} went through.` };
    }
    if (t.status === "processing" || t.status === "pending") {
        return {
            Icon: ClockIcon,
            headline: "Processing",
            text: "We’re confirming with the provider. Your money is held until then, and this page updates by itself.",
        };
    }
    if (wasNeverCharged(t)) {
        return {
            Icon: CrossIcon,
            headline: "Failed",
            text: `${t.status_message} Nothing was charged.`,
        };
    }
    return {
        Icon: UndoIcon,
        headline: "Refunded",
        text: "The provider couldn’t complete this, so your money went back to your wallet.",
    };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex justify-between gap-4 border-t border-line py-3 first:border-t-0">
            <dt className="text-muted">{label}</dt>
            <dd className="break-words text-right font-medium">{children}</dd>
        </div>
    );
}

export function Receipt({ t }: { t: Transaction }) {
    const { Icon, headline, text } = describe(t);
    const processing = t.status === "processing" || t.status === "pending";
    const meta = t.metadata ?? {};
    const token = typeof meta.token === "string" ? meta.token : null;
    const customer = typeof meta.customer_name === "string" ? meta.customer_name : "";
    const address = typeof meta.address === "string" ? meta.address : "";

    return (
        <>
            <AutoRefresh active={processing} />

            <header className="rounded-b-[2rem] bg-burgundy px-6 pb-8 pt-[calc(2rem+env(safe-area-inset-top))] text-center text-cream">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-cream/15">
                    <Icon className="size-8" />
                </div>
                <h1 className="mt-4 text-2xl font-bold tracking-tight">{headline}</h1>
                <p className="mt-4 text-5xl font-bold tracking-tight tabular-nums">
                    {naira(t.amount)}
                </p>
                <p className="mx-auto mt-3 max-w-xs text-sm opacity-90">{text}</p>
            </header>

            {token && (
                <section className="mx-4 mt-4 rounded-2xl border border-line bg-surface p-5 text-center">
                    <p className="text-sm text-muted">Your electricity token</p>
                    <p className="mt-1 text-2xl font-bold tracking-wide tabular-nums">{token}</p>
                    <div className="mt-3">
                        <CopyButton text={token} />
                    </div>
                    <p className="mt-3 text-sm text-muted">
                        Enter this on your meter to load the units.
                    </p>
                </section>
            )}

            <section className="mx-4 mt-4 rounded-2xl border border-line bg-surface px-5 py-2">
                <dl>
                    <Row label="Service">{titleFor(t)}</Row>
                    {t.recipient && <Row label="To">{t.recipient}</Row>}
                    {customer && <Row label="Customer">{customer}</Row>}
                    {address && <Row label="Address">{address}</Row>}
                    <Row label="Date">{dateTimeLabel(t.created_at)}</Row>
                    <Row label="Reference">
                        <span className="break-all">{t.id}</span>
                    </Row>
                </dl>
            </section>

            <div className="mx-4 mt-4">
                <Link
                    href="/"
                    className="flex min-h-12 items-center justify-center rounded-full bg-burgundy font-semibold text-cream"
                >
                    Done
                </Link>
            </div>
        </>
    );
}