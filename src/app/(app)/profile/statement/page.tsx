import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Me } from "@/lib/types";
import BackHeader from "@/components/BackHeader";
import LoadError from "@/components/LoadError";
import PageShell from "@/components/PageShell";
import StatementBuilder from "@/components/StatementBuilder";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Account statement" };

async function Content() {
  const res = await authed<Me>("/api/v1/auth/me/");
  if (!res.ok) return <LoadError>We couldn’t load your details. Please try again.</LoadError>;
  const me = res.data;
  return <StatementBuilder name={`${me.first_name} ${me.last_name}`.trim()} email={me.email} />;
}

export default function StatementPage() {
  return (
    <PageShell>
      <BackHeader title="Account statement" href="/profile" label="Back to profile" />
      <p className="mt-4 mb-5 text-center text-muted">See your payments and top-ups for any period, and save a PDF.</p>
      <Suspense fallback={<Skeleton className="h-60" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
