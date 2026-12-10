import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ElectricityForm } from "@/components/electricity-form";
import { ChevronLeftIcon } from "@/components/icons";
import { authed } from "@/lib/data";
import type { Wallet } from "@/lib/types";

export const metadata: Metadata = { title: "Buy electricity" };

async function ElectricityContent() {
    const [wallet, discos] = await Promise.all([
        authed<Wallet>("/api/v1/wallet/"),
        authed<{ id: string; name: string }[]>("/api/v1/electricity/discos/"),
    ]);

    if (!wallet.ok || !discos.ok) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load this page. Go back and try again.
            </p>
        );
    }
    return <ElectricityForm discos={discos.data} balance={wallet.data.balance} />;
}

export default function ElectricityPage() {
    return (
        <div className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
            <Link
                href="/bills"
                className="inline-flex items-center gap-1 text-sm font-semibold text-burgundy"
            >
                <ChevronLeftIcon className="size-4" />
                Bills
            </Link>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">Buy electricity</h1>
            <p className="mb-5 mt-1 text-muted">We’ll show you whose meter it is before you pay.</p>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-soft/60" />}>
                <ElectricityContent />
            </Suspense>
        </div>
    );
}