import { dayLabel, naira, timeLabel } from "@/lib/format";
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

const cap = (text: string) => (text ? text[0].toUpperCase() + text.slice(1) : text);

function titleFor(t: Transaction) {
    const m = t.metadata ?? {};
    const network = String(m.network ?? "").toUpperCase();
    switch (t.type) {
        case "airtime":
            return network ? `${network} airtime` : "Airtime";
        case "data":
            return m.plan_name ? `${network} ${m.plan_name}`.trim() : "Data bundle";
        case "electricity":
            return m.disco ? `${cap(String(m.disco))} electricity` : "Electricity";
        case "cable":
            return "Cable TV";
        case "funding":
            return "Wallet top-up";
    }
}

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
        // Our backend only skips the refund when the wallet was never charged.
        const neverCharged = /insufficient|frozen/i.test(t.status_message);
        return neverCharged ? (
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

    let lastDay = "";
    return (
        <div>
            {items.map((t) => {
                const day = dayLabel(t.created_at);
                const showDay = day !== lastDay;
                lastDay = day;
                const Icon = ICONS[t.type];
                const sign = t.type === "funding" ? "+" : t.status === "failed" ? "" : "−";

                return (
                    <div key={t.id}>
                        {showDay && <p className="pb-1 pt-3.5 text-sm text-muted">{day}</p>}
                        <div className="grid grid-cols-[2.375rem_1fr_auto] items-start gap-3 border-t border-line py-3 first:border-t-0">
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
                        </div>
                    </div>
                );
            })}
        </div>
    );
}