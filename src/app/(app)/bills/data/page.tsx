import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DataForm } from "@/components/data-form";
import { ChevronLeftIcon } from "@/components/icons";
import { authed } from "@/lib/data";
import type { DataPlan, Wallet } from "@/lib/types";

export const metadata: Metadata = { title: "Buy data" };

async function DataContent() {
    const [wallet, plans] = await Promise.all([
        authed<Wallet>("/api/v1/wallet/"),
        authed<DataPlan[]>("/api/v1/data/plans/"),
    ]);

    if (!wallet.ok || !plans.ok) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load the data plans. Go back and try again.
            </p>
        );
    }
    return <DataForm plans={plans.data} balance={wallet.data.balance} />;
}

export default function DataPage() {
    return (
        <div className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
            <Link
                href="/bills"
                className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy"
            >
                <ChevronLeftIcon className="size-4" />
                Bills
            </Link>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">Buy data</h1>
            <p className="mb-5 mt-1 text-muted">Pick a plan and see the price first.</p>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-soft/60" />}>
                <DataContent />
            </Suspense>
        </div>
    );
}