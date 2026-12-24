import { CABLE_PROVIDERS, labelFor } from "@/content/services";
import type { Transaction } from "./types";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function titleFor(t: Transaction) {
  const m = t.metadata ?? {};
  const network = String(m.network ?? "").toUpperCase();
  switch (t.type) {
    case "airtime":
      return network ? `${network} airtime` : "Airtime";
    case "data":
      return m.plan_name ? `${network} ${m.plan_name}`.trim() : "Data bundle";
    case "electricity":
      return m.disco ? `${capitalize(String(m.disco))} electricity` : "Electricity";
    case "cable": {
      const provider = labelFor(CABLE_PROVIDERS, String(m.cable_provider)) || "Cable TV";
      return m.plan_name ? `${provider} ${m.plan_name}` : provider;
    }
    case "funding":
      return "Wallet top-up";
  }
}

export function isProcessing(t: Transaction) {
  return t.status === "processing" || t.status === "pending";
}

export function wasNeverCharged(t: Transaction) {
  return /insufficient|frozen|interrupted/i.test(t.status_message);
}

export type Outcome = "success" | "processing" | "failed" | "refunded";

export const OUTCOME_LABELS: Record<Outcome, string> = {
  success: "Successful",
  processing: "Processing",
  failed: "Failed",
  refunded: "Refunded",
};

export function outcomeOf(t: Transaction): Outcome {
  if (t.status === "success") return "success";
  if (isProcessing(t)) return "processing";
  return wasNeverCharged(t) ? "failed" : "refunded";
}
