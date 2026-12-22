import Link from "next/link";
import { Check, Clock, Undo2, X } from "lucide-react";
import { dateTimeLabel } from "@/lib/format";
import { isProcessing, titleFor, wasNeverCharged } from "@/lib/transactions";
import type { Transaction } from "@/lib/types";
import AutoRefresh from "@/components/AutoRefresh";
import CopyButton from "@/components/CopyButton";
import StatusHero from "@/components/StatusHero";
import { buttonStyles } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SummaryList, { type SummaryRow } from "@/components/ui/SummaryList";

function describe(t: Transaction) {
  if (t.status === "success") {
    return { Icon: Check, headline: "Successful", text: `${titleFor(t)} went through.` };
  }
  if (isProcessing(t)) {
    return {
      Icon: Clock,
      headline: "Processing",
      text: "We’re confirming with the provider. Your money is held until then, and this page updates by itself.",
    };
  }
  if (wasNeverCharged(t)) {
    return { Icon: X, headline: "Failed", text: `${t.status_message} Nothing was charged.` };
  }
  return {
    Icon: Undo2,
    headline: "Refunded",
    text: "The provider couldn’t complete this, so your money went back to your wallet.",
  };
}

function metaString(meta: Record<string, unknown>, key: string) {
  const value = meta[key];
  return typeof value === "string" ? value : "";
}

export default function Receipt({ t }: { t: Transaction }) {
  const { Icon, headline, text } = describe(t);
  const meta = t.metadata ?? {};
  const token = metaString(meta, "token");
  const customer = metaString(meta, "customer_name");
  const address = metaString(meta, "address");

  const rows: SummaryRow[] = [
    { label: "Service", value: titleFor(t) },
    ...(t.recipient ? [{ label: "To", value: t.recipient }] : []),
    ...(customer ? [{ label: "Customer", value: customer }] : []),
    ...(address ? [{ label: "Address", value: address }] : []),
    { label: "Date", value: dateTimeLabel(t.created_at) },
    { label: "Reference", value: <span className="break-all">{t.id}</span> },
  ];

  return (
    <>
      <AutoRefresh active={isProcessing(t)} />
      <StatusHero Icon={Icon} headline={headline} amount={t.amount}>
        {text}
      </StatusHero>

      <div className="space-y-4 px-4 pt-4">
        {token && (
          <Card className="text-center">
            <p className="text-small text-muted">Your electricity token</p>
            <p className="mt-1 text-title font-bold tracking-wide tabular-nums">{token}</p>
            <div className="mt-3">
              <CopyButton text={token} label="Copy token" />
            </div>
            <p className="mt-3 text-small text-muted">Enter this on your meter to load the units.</p>
          </Card>
        )}

        <Card className="py-2">
          <SummaryList rows={rows} />
        </Card>

        <Link href="/" className={buttonStyles({ block: true })}>
          Done
        </Link>
      </div>
    </>
  );
}
