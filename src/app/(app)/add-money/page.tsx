import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AddMoneyForm } from "@/components/add-money-form";
import { ChevronLeftIcon } from "@/components/icons";
import { authed } from "@/lib/data";
import type { Wallet } from "@/lib/types";

export const metadata: Metadata = { title: "Add money" };

async function AddMoneyContent() {
    const wallet = await authed<Wallet>("/api/v1/wallet/");
    if (!wallet.ok) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load your wallet. Go back and try again.
            </p>
        );
    }
    return <AddMoneyForm balance={wallet.data.balance} />;
}

export default function AddMoneyPage() {
    return (
        <div className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
            <Link
                href="/"
                className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy"
            >
                <ChevronLeftIcon className="size-4" />
                Home
            </Link>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">Add money</h1>
            <p className="mb-5 mt-1 text-muted">Top up your wallet to pay for bills.</p>

            <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-soft/60" />}>
                <AddMoneyContent />
            </Suspense>
        </div>
    );
}