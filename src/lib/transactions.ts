import type { Transaction } from "./types";

const cap = (text: string) => (text ? text[0].toUpperCase() + text.slice(1) : text);

const CABLE_LABELS: Record<string, string> = {
    dstv: "DStv",
    gotv: "GOtv",
    startimes: "StarTimes",
};

export function titleFor(t: Transaction) {
    const m = t.metadata ?? {};
    const network = String(m.network ?? "").toUpperCase();
    switch (t.type) {
        case "airtime":
            return network ? `${network} airtime` : "Airtime";
        case "data":
            return m.plan_name ? `${network} ${m.plan_name}`.trim() : "Data bundle";
        case "electricity":
            return m.disco ? `${cap(String(m.disco))} electricity` : "Electricity";
        case "cable": {
            const provider = CABLE_LABELS[String(m.cable_provider)] ?? "Cable TV";
            return m.plan_name ? `${provider} ${m.plan_name}` : provider;
        }
        case "funding":
            return "Wallet top-up";
    }
}


export function wasNeverCharged(t: Transaction) {
    return /insufficient|frozen/i.test(t.status_message);
}