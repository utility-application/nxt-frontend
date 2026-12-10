import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MockCheckout } from "@/components/mock-checkout";
import { authed } from "@/lib/data";
import { mockCheckoutEnabled } from "@/lib/mock-checkout";
import type { Funding } from "@/lib/types";

export const metadata: Metadata = { title: "Test checkout" };

async function CheckoutContent({ params }: { params: Promise<{ id: string }> }) {
    if (!mockCheckoutEnabled()) notFound();

    const { id } = await params;
    const res = await authed<Funding>(`/api/v1/funding/${encodeURIComponent(id)}/`);
    if (res.status === 404) notFound();
    if (!res.ok) {
        return (
            <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
                We couldn’t load this payment.
            </p>
        );
    }

    if (res.data.status !== "pending") {
        return (
            <div className="rounded-2xl border border-line bg-surface p-6">
                <p className="font-semibold">This payment is already finished.</p>
                <Link
                    href={`/add-money/${encodeURIComponent(res.data.id)}`}
                    className="mt-4 inline-block font-semibold text-burgundy underline"
                >
                    See the result
                </Link>
            </div>
        );
    }
    return <MockCheckout id={res.data.id} amount={res.data.amount} />;
}

export default function MockCheckoutPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <main className="mx-auto min-h-dvh max-w-md px-4 py-10">
            <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-soft/60" />}>
                <CheckoutContent params={params} />
            </Suspense>
        </main>
    );
}