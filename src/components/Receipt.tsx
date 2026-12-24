import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TRANSACTION_ICONS, TRANSACTION_TYPE_LABELS } from "@/content/services";
import { dateTimeLabel, naira } from "@/lib/format";
import { isProcessing, titleFor, wasNeverCharged } from "@/lib/transactions";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import AutoRefresh from "@/components/AutoRefresh";
import Brand from "@/components/Brand";
import CopyButton from "@/components/CopyButton";
import RingPattern from "@/components/RingPattern";
import ShareReceipt from "@/components/ShareReceipt";
import { buttonStyles } from "@/components/ui/Button";

const STATUS = {
  success: { label: "Successful", tone: "text-ok", dot: "bg-ok" },
  processing: { label: "Processing", tone: "text-wait", dot: "bg-wait" },
  failed: { label: "Failed", tone: "text-danger", dot: "bg-danger" },
  refunded: { label: "Refunded", tone: "text-refund", dot: "bg-refund" },
};

function outcome(t: Transaction): keyof typeof STATUS {
  if (t.status === "success") return "success";
  if (isProcessing(t)) return "processing";
  return wasNeverCharged(t) ? "failed" : "refunded";
}

function describe(t: Transaction, state: keyof typeof STATUS) {
  if (state === "success") {
    return t.type === "funding"
      ? "Money added to your Gbam wallet."
      : `${titleFor(t)}${t.recipient ? ` for ${t.recipient}` : ""} went through.`;
  }
  if (state === "processing") {
    return "We’re confirming with the provider. Your money is held until then, and this page updates by itself.";
  }
  if (state === "failed") return `${t.status_message} Nothing was charged.`;
  return "The provider couldn’t complete this, so your money went back to your wallet.";
}

function metaString(meta: Record<string, unknown>, key: string) {
  const value = meta[key];
  return typeof value === "string" ? value : "";
}

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-small text-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold break-words">{children}</dd>
    </div>
  );
}

export default function Receipt({ t }: { t: Transaction }) {
  const state = outcome(t);
  const status = STATUS[state];
  const Icon = TRANSACTION_ICONS[t.type];
  const meta = t.metadata ?? {};
  const token = metaString(meta, "token");
  const customer = metaString(meta, "customer_name");
  const address = metaString(meta, "address");
  const isFunding = t.type === "funding";

  return (
    <div className="px-4 pt-[calc(1rem+env(safe-area-inset-top))]">
      <AutoRefresh active={isProcessing(t)} />

      <header className="mb-4 grid grid-cols-[2.5rem_1fr_2.5rem] items-center">
        <Link
          href="/activity"
          aria-label="Back to activity"
          className="grid size-10 place-items-center rounded-full text-fg hover:bg-soft"
        >
          <ChevronLeft aria-hidden className="size-6" />
        </Link>
        <h1 className="text-center text-lead font-bold">Transaction receipt</h1>
      </header>

      <div id="receipt-card" className="receipt-shadow">
        <article className="receipt-edge relative isolate overflow-hidden rounded-t-card bg-surface px-6 pt-6 pb-10">
          <RingPattern className="-top-28 -right-28 -z-10 size-72 text-brand/[0.06]" />

          <div className="flex items-start justify-between gap-3">
            <span className="grid size-14 place-items-center rounded-full border border-line bg-soft text-accent">
              <Icon aria-hidden className="size-6" />
            </span>
            <Brand size="xl" />
          </div>

          <p className="mt-6 text-small text-muted">{isFunding ? "You added" : "You paid"}</p>
          <p className="text-figure font-bold tabular-nums">{naira(t.amount)}</p>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
            <Field label="Service" wide>
              {titleFor(t)}
            </Field>
            {t.recipient && (
              <Field label="Recipient" wide>
                {t.recipient}
                {customer && <span className="block font-normal text-muted">{customer}</span>}
              </Field>
            )}
            {address && (
              <Field label="Address" wide>
                {address}
              </Field>
            )}
            <Field label="Date" wide>
              {dateTimeLabel(t.created_at)}
            </Field>
            <Field label="Transaction type">{TRANSACTION_TYPE_LABELS[t.type]}</Field>
            <Field label="Status">
              <span className={cn("inline-flex items-center gap-1.5", status.tone)}>
                <span aria-hidden className={cn("size-2 rounded-full", status.dot)} />
                {status.label}
              </span>
            </Field>
          </dl>

          {token && (
            <div className="mt-6 rounded-control bg-soft p-4 text-center">
              <p className="text-small text-muted">Electricity token</p>
              <p className="mt-1 text-lead font-bold tracking-wider tabular-nums">{token}</p>
              <div data-share-hide className="mt-3">
                <CopyButton text={token} label="Copy token" />
              </div>
            </div>
          )}

          <hr className="-mx-6 my-6 border-t-2 border-dashed border-line" />

          <dl className="space-y-5">
            <Field label="Description">
              <span className="font-normal">{describe(t, state)}</span>
            </Field>
            <div className="flex items-end justify-between gap-3">
              <Field label="Transaction reference">
                <span className="break-all">{t.id}</span>
              </Field>
              <div data-share-hide className="shrink-0">
                <CopyButton text={t.id} label="Copy" />
              </div>
            </div>
          </dl>

          <p className="mt-8 text-center text-label text-muted">Thank you for using Gbam.</p>
        </article>
      </div>

      <div className="mt-6 space-y-3">
        <ShareReceipt targetId="receipt-card" fileName={`gbam-receipt-${t.id}`} title="Gbam receipt" />
        <Link href="/" className={buttonStyles({ variant: "ghost", block: true })}>
          Done
        </Link>
      </div>
    </div>
  );
}
