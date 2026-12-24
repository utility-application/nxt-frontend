import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Transaction } from "@/lib/types";
import LoadError from "@/components/LoadError";
import Receipt from "@/components/Receipt";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Receipt" };

type Params = { params: Promise<{ id: string }> };

async function Content({ params }: Params) {
  const { id } = await params;
  const res = await authed<Transaction>(`/api/v1/transactions/${encodeURIComponent(id)}/`);

  if (res.status === 404) notFound();
  if (!res.ok) return <LoadError className="m-4">We couldn’t load this receipt. Please try again.</LoadError>;
  return <Receipt t={res.data} />;
}

export default function ReceiptPage({ params }: Params) {
  return (
    <Suspense
      fallback={
        <div className="px-4 pt-4">
          <Skeleton className="mx-auto mb-4 h-7 w-48" />
          <Skeleton className="h-[34rem]" />
        </div>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}
