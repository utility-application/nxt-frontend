import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Receipt } from "@/components/receipt";
import { authed } from "@/lib/data";
import type { Transaction } from "@/lib/types";

export const metadata: Metadata = { title: "Receipt" };

async function ReceiptContent({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const res = await authed<Transaction>(
        `/api/v1/transactions/${encodeURIComponent(id)}/`,
    );

    if (res.status === 404) notFound();
    if (!res.ok) {
        return (
            <p className="m-4 rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load this receipt. Please try again.
            </p>
        );
    }
    return <Receipt t={res.data} />;
}

export default function ReceiptPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense fallback={<div className="h-80 animate-pulse rounded-b-[2rem] bg-burgundy/90" />}>
            <ReceiptContent params={params} />
        </Suspense>
    );
}