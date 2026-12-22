import Link from "next/link";
import { Check, Clock, X } from "lucide-react";
import { dateTimeLabel, naira } from "@/lib/format";
import type { Funding } from "@/lib/types";
import AutoRefresh from "@/components/AutoRefresh";
import StatusHero from "@/components/StatusHero";
import { buttonStyles } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SummaryList, { type SummaryRow } from "@/components/ui/SummaryList";

const COPY = {
  success: { Icon: Check, headline: "Money added", text: "Your wallet has been topped up." },
  failed: {
    Icon: X,
    headline: "Payment failed",
    text: "The payment didn’t go through. Nothing was added to your wallet.",
  },
  review: {
    Icon: Clock,
    headline: "We’re checking this payment",
    text: "We need to confirm this payment before adding the money. Nothing has been added yet. If you were charged, we’ll sort it out.",
  },
  pending: {
    Icon: Clock,
    headline: "Waiting for payment",
    text: "We’re waiting for the payment provider to confirm. This page updates by itself. If you didn’t finish paying, you can start again.",
  },
} satisfies Record<Funding["status"], unknown>;

export default function FundingStatus({ f, balance }: { f: Funding; balance: number | null }) {
  const { Icon, headline, text } = COPY[f.status];
  const succeeded = f.status === "success";
  const canRetry = f.status === "failed" || f.status === "pending";

  const rows: SummaryRow[] = [
    { label: "Amount", value: naira(f.amount) },
    ...(succeeded && balance !== null ? [{ label: "New balance", value: naira(balance) }] : []),
    { label: "Date", value: dateTimeLabel(f.created_at) },
    { label: "Reference", value: <span className="break-all">{f.id}</span> },
  ];

  return (
    <>
      <AutoRefresh active={f.status === "pending"} />
      <StatusHero Icon={Icon} headline={headline} amount={f.amount}>
        {text}
      </StatusHero>

      <div className="space-y-3 px-4 pt-4">
        <Card className="mb-4 py-2">
          <SummaryList rows={rows} />
        </Card>

        {canRetry && (
          <Link href="/add-money" className={buttonStyles({ block: true })}>
            {f.status === "failed" ? "Try again" : "Start again"}
          </Link>
        )}
        <Link href="/" className={buttonStyles({ block: true, variant: succeeded ? "primary" : "secondary" })}>
          {succeeded ? "Done" : "Back to wallet"}
        </Link>
      </div>
    </>
  );
}
