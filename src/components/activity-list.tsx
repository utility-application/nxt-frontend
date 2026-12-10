import Link from "next/link";
import { dayLabel, naira, timeLabel } from "@/lib/format";
import { titleFor, wasNeverCharged } from "@/lib/transactions";
import type { Transaction } from "@/lib/types";
import { BoltIcon, DataIcon, PhoneIcon, PlusIcon, TvIcon } from "./icons";

const ICONS = {
    airtime: PhoneIcon,
    data: DataIcon,
    electricity: BoltIcon,
    cable: TvIcon,
    funding: PlusIcon,
};

const TONES = {
    wait: "bg-wait-bg text-wait",
    refund: "bg-refund-bg text-refund",
    danger: "bg-danger-bg text-danger",
};

function Note({
    tone,
    label,
    children,
}: {
    tone: keyof typeof TONES;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <>
            <p className="text-sm leading-snug text-muted">{children}</p>
            <span
                className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold before:size-1.5 before:rounded-full before:bg-current ${TONES[tone]}`}
            >
                {label}
            </span>
        </>
    );
}

function Status({ t }: { t: Transaction }) {
    if (t.status === "processing" || t.status === "pending") {
        return (
            <Note tone="wait" label="Processing">
                We’re confirming with the provider. Your money is held until then.
            </Note>
        );
    }
    if (t.status === "failed") {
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
    return null;
}

export function ActivityList({ items }: { items: Transaction[] }) {
    if (items.length === 0) {
        return (
            <p className="py-6 text-center text-muted">
                Nothing here yet. When you buy airtime or add money, it shows up here.
            </p>
        );
    }

    return (
        <div>
            {items.map((t, i) => {
                const day = dayLabel(t.created_at);
                const showDay = i === 0 || dayLabel(items[i - 1].created_at) !== day;
                const Icon = ICONS[t.type];
                const sign = t.type === "funding" ? "+" : t.status === "failed" ? "" : "−";

                return (
                    <div key={t.id}>
                        {showDay && <p className="pb-1 pt-3.5 text-sm text-muted">{day}</p>}
                        <Link
                            href={`/transactions/${t.id}`}
                            className={`grid grid-cols-[2.375rem_1fr_auto] items-start gap-3 py-3 ${showDay ? "" : "border-t border-line"
                                }`}
                        >
                            <span className="grid size-[2.375rem] place-items-center rounded-[0.625rem] bg-soft text-burgundy">
                                <Icon />
                            </span>
                            <div>
                                <p className="font-semibold">{titleFor(t)}</p>
                                <p className="text-sm text-muted">
                                    {t.recipient ? `${t.recipient}, ` : ""}
                                    {timeLabel(t.created_at)}
                                </p>
                                <Status t={t} />
                            </div>
                            <p
                                className={`text-right font-semibold tabular-nums ${t.type === "funding" ? "text-ok" : ""
                                    }`}
                            >
                                {sign}
                                {naira(t.amount)}
                            </p>
                        </Link>
                    </div>
                );
            })}
        </div>
    );
}