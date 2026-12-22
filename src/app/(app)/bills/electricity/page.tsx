import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Disco, Wallet } from "@/lib/types";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import ElectricityForm from "@/components/forms/ElectricityForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Buy electricity" };

async function Content() {
  const [wallet, discos] = await Promise.all([
    authed<Wallet>("/api/v1/wallet/"),
    authed<Disco[]>("/api/v1/electricity/discos/"),
  ]);
  if (!wallet.ok || !discos.ok) return <LoadError>We couldn’t load this page. Go back and try again.</LoadError>;
  return <ElectricityForm discos={discos.data} balance={wallet.data.balance} />;
}

export default function ElectricityPage() {
  return (
    <PageShell>
      <PageHeader
        title="Buy electricity"
        description="We’ll show you whose meter it is before you pay."
        back={{ href: "/bills", label: "Bills" }}
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
