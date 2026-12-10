import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FundingStatus } from "@/components/funding-status";
import { authed } from "@/lib/data";
import type { Funding, Wallet } from "@/lib/types";

export const metadata: Metadata = { title: "Payment status" };

async function StatusContent({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [funding, wallet] = await Promise.all([
        authed<Funding>(`/api/v1/funding/${encodeURIComponent(id)}/`),
        authed<Wallet>("/api/v1/wallet/"),
    ]);

    if (funding.status === 404) notFound();
    if (!funding.ok) {
        return (
            <p className="m-4 rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load this payment. Please try again.
            </p>
        );
    }
    return (
        <FundingStatus f={funding.data} balance={wallet.ok ? wallet.data.balance : null} />
    );
}

export default function PaymentStatusPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense fallback={<div className="h-80 animate-pulse rounded-b-[2rem] bg-burgundy/90" />}>
            <StatusContent params={params} />
        </Suspense>
    );
}