import Link from "next/link";
import { TRANSACTION_ICONS } from "@/content/services";
import { dayLabel, naira, timeLabel } from "@/lib/format";
import { isProcessing, titleFor, wasNeverCharged } from "@/lib/transactions";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONES = {
  wait: "bg-wait-soft text-wait",
  refund: "bg-refund-soft text-refund",
  danger: "bg-danger-soft text-danger",
};

function Note({ tone, label, children }: { tone: keyof typeof TONES; label: string; children: React.ReactNode }) {
  return (
    <>
      <p className="text-small leading-snug text-muted">{children}</p>
      <span
        className={cn(
          "mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-label font-semibold",
          TONES[tone],
        )}
      >
        {label}
      </span>
    </>
  );
}

function Status({ t }: { t: Transaction }) {
  if (isProcessing(t)) {
    return (
      <Note tone="wait" label="Processing">
        We’re confirming with the provider. Your money is held until then.
      </Note>
    );
  }
  if (t.status !== "failed") return null;
  return wasNeverCharged(t) ? (
    <Note tone="danger" label="Failed">
      {t.status_message}
    </Note>
  ) : (
    <Note tone="refund" label="Refunded">
      The provider couldn’t complete this, so your money went back to your wallet.
    </Note>
  );
}

function signFor(t: Transaction) {
  if (t.type === "funding") return "+";
  return t.status === "failed" ? "" : "−";
}

const DEFAULT_EMPTY = "Nothing here yet. When you buy airtime or add money, it shows up here.";

export default function ActivityList({ items, empty = DEFAULT_EMPTY }: { items: Transaction[]; empty?: string }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-muted">{empty}</p>;
  }

  return (
    <div>
      {items.map((t, i) => {
        const day = dayLabel(t.created_at);
        const previous = items[i - 1];
        const showDay = !previous || dayLabel(previous.created_at) !== day;
        const Icon = TRANSACTION_ICONS[t.type];

        return (
          <div key={t.id}>
            {showDay && <p className="pt-3.5 pb-1 text-small text-muted">{day}</p>}
            <Link
              href={`/transactions/${t.id}`}
              className={cn(
                "grid grid-cols-[2.375rem_1fr_auto] items-start gap-3 py-3",
                !showDay && "border-t border-line",
              )}
            >
              <span className="grid size-[2.375rem] place-items-center rounded-control bg-soft text-accent">
                <Icon aria-hidden className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{titleFor(t)}</p>
                <p className="text-small text-muted">
                  {t.recipient ? `${t.recipient}, ` : ""}
                  {timeLabel(t.created_at)}
                </p>
                <Status t={t} />
              </div>
              <p className={cn("text-right font-semibold tabular-nums", t.type === "funding" && "text-ok")}>
                {signFor(t)}
                {naira(t.amount)}
              </p>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
