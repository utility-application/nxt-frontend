import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { CablePlan, Wallet } from "@/lib/types";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import CableForm from "@/components/forms/CableForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Pay for cable TV" };

async function Content() {
  const [wallet, plans] = await Promise.all([
    authed<Wallet>("/api/v1/wallet/"),
    authed<CablePlan[]>("/api/v1/cable/plans/"),
  ]);
  if (!wallet.ok || !plans.ok) return <LoadError>We couldn’t load this page. Go back and try again.</LoadError>;
  return <CableForm plans={plans.data} balance={wallet.data.balance} />;
}

export default function CablePage() {
  return (
    <PageShell>
      <PageHeader
        title="Cable TV"
        description="Renew or change your bouquet."
        back={{ href: "/bills", label: "Bills" }}
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
