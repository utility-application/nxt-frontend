import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import { mockCheckoutEnabled } from "@/lib/mock-checkout";
import type { Funding } from "@/lib/types";
import LoadError from "@/components/LoadError";
import MockCheckout from "@/components/MockCheckout";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Test checkout" };

type Params = { params: Promise<{ id: string }> };

async function Content({ params }: Params) {
  if (!mockCheckoutEnabled()) notFound();

  const { id } = await params;
  const res = await authed<Funding>(`/api/v1/funding/${encodeURIComponent(id)}/`);
  if (res.status === 404) notFound();
  if (!res.ok) return <LoadError>We couldn’t load this payment.</LoadError>;

  if (res.data.status !== "pending") {
    return (
      <Card as="div" className="p-6">
        <p className="font-semibold">This payment is already finished.</p>
        <Link
          href={`/add-money/${encodeURIComponent(res.data.id)}`}
          className="mt-4 inline-block font-semibold text-accent underline"
        >
          See the result
        </Link>
      </Card>
    );
  }
  return <MockCheckout id={res.data.id} amount={res.data.amount} />;
}

export default function MockCheckoutPage({ params }: Params) {
  return (
    <main id="main" className="mx-auto min-h-dvh max-w-app px-4 py-10">
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Content params={params} />
      </Suspense>
    </main>
  );
}
