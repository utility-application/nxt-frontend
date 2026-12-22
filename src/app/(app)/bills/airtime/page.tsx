import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Wallet } from "@/lib/types";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import AirtimeForm from "@/components/forms/AirtimeForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Buy airtime" };

async function Content() {
  const wallet = await authed<Wallet>("/api/v1/wallet/");
  if (!wallet.ok) return <LoadError>We couldn’t load your wallet. Go back and try again.</LoadError>;
  return <AirtimeForm balance={wallet.data.balance} />;
}

export default function AirtimePage() {
  return (
    <PageShell>
      <PageHeader
        title="Buy airtime"
        description="Top up any Nigerian number."
        back={{ href: "/bills", label: "Bills" }}
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
