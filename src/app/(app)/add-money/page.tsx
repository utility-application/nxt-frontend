import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Wallet } from "@/lib/types";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import AddMoneyForm from "@/components/forms/AddMoneyForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Add money" };

async function Content() {
  const wallet = await authed<Wallet>("/api/v1/wallet/");
  if (!wallet.ok) return <LoadError>We couldn’t load your wallet. Go back and try again.</LoadError>;
  return <AddMoneyForm balance={wallet.data.balance} />;
}

export default function AddMoneyPage() {
  return (
    <PageShell>
      <PageHeader
        title="Add money"
        description="Top up your wallet to pay for bills."
        back={{ href: "/", label: "Home" }}
      />
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
