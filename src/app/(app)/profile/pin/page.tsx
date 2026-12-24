import { Suspense } from "react";
import type { Metadata } from "next";
import { authed } from "@/lib/data";
import type { Me } from "@/lib/types";
import BackHeader from "@/components/BackHeader";
import LoadError from "@/components/LoadError";
import PageShell from "@/components/PageShell";
import SetPinForm from "@/components/forms/SetPinForm";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Transaction PIN" };

async function Content() {
  const res = await authed<Me>("/api/v1/auth/me/");
  if (!res.ok) return <LoadError>We couldn’t load your details. Please try again.</LoadError>;
  const hasPin = Boolean(res.data.has_pin);
  return (
    <>
      <p className="mt-4 mb-5 text-center text-muted">
        {hasPin
          ? "Forgot your PIN or want a new one? Confirm your password and choose a new PIN."
          : "Your PIN keeps your wallet safe. You’ll need it to approve every payment."}
      </p>
      <SetPinForm hasPin={hasPin} />
    </>
  );
}

export default function PinPage() {
  return (
    <PageShell>
      <BackHeader title="Transaction PIN" href="/profile" label="Back to profile" />
      <Suspense fallback={<Skeleton className="mt-4 h-96" />}>
        <Content />
      </Suspense>
    </PageShell>
  );
}
