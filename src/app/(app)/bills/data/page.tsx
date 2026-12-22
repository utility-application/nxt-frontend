import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { DataPlan, Wallet } from "@/lib/types";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import DataForm from "@/components/forms/DataForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Buy data" };

async function Content() {
  const [wallet, plans] = await Promise.all([
    authed<Wallet>("/api/v1/wallet/"),
    authed<DataPlan[]>("/api/v1/data/plans/"),
  ]);
  if (!wallet.ok || !plans.ok) return <LoadError>We couldn’t load the data plans. Go back and try again.</LoadError>;
  return <DataForm plans={plans.data} balance={wallet.data.balance} />;
}

export default function DataPage() {
  return (
    <PageShell>
      <PageHeader
        title="Buy data"
        description="Pick a plan and see the price first."
        back={{ href: "/bills", label: "Bills" }}
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
