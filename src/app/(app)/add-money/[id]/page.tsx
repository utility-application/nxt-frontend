import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Funding, Wallet } from "@/lib/types";
import FundingStatus from "@/components/FundingStatus";
import LoadError from "@/components/LoadError";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Payment status" };

type Params = { params: Promise<{ id: string }> };

async function Content({ params }: Params) {
  const { id } = await params;
  const [funding, wallet] = await Promise.all([
    authed<Funding>(`/api/v1/funding/${encodeURIComponent(id)}/`),
    authed<Wallet>("/api/v1/wallet/"),
  ]);

  if (funding.status === 404) notFound();
  if (!funding.ok) return <LoadError className="m-4">We couldn’t load this payment. Please try again.</LoadError>;
  return <FundingStatus f={funding.data} balance={wallet.ok ? wallet.data.balance : null} />;
}

export default function PaymentStatusPage({ params }: Params) {
  return (
    <Suspense fallback={<Skeleton className="h-80 rounded-t-none rounded-b-sheet bg-brand/90" />}>
      <Content params={params} />
    </Suspense>
  );
}
