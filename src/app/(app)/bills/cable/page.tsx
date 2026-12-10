import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CableForm } from "@/components/cable-form";
import { ChevronLeftIcon } from "@/components/icons";
import { authed } from "@/lib/data";
import type { CablePlan, Wallet } from "@/lib/types";

export const metadata: Metadata = { title: "Pay for cable TV" };

async function CableContent() {
    const [wallet, plans] = await Promise.all([
        authed<Wallet>("/api/v1/wallet/"),
        authed<CablePlan[]>("/api/v1/cable/plans/"),
    ]);

    if (!wallet.ok || !plans.ok) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load this page. Go back and try again.
            </p>
        );
    }
    return <CableForm plans={plans.data} balance={wallet.data.balance} />;
}

export default function CablePage() {
    return (
        <div className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
            <Link
                href="/bills"
                className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy"
            >
                <ChevronLeftIcon className="size-4" />
                Bills
            </Link>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">Cable TV</h1>
            <p className="mb-5 mt-1 text-muted">Renew or change your bouquet.</p>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-soft/60" />}>
                <CableContent />
            </Suspense>
        </div>
    );
}