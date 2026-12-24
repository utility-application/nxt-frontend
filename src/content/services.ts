import { ChartNoAxesColumnIncreasing, type LucideIcon, Plus, Smartphone, Tv, Zap } from "lucide-react";
import type { Transaction } from "@/lib/types";

export type Option<T extends string = string> = { id: T; label: string };

export const NETWORKS = [
  { id: "mtn", label: "MTN" },
  { id: "airtel", label: "Airtel" },
  { id: "glo", label: "Glo" },
  { id: "9mobile", label: "9mobile" },
] as const satisfies readonly Option[];

export const CABLE_PROVIDERS = [
  { id: "dstv", label: "DStv" },
  { id: "gotv", label: "GOtv" },
  { id: "startimes", label: "StarTimes" },
] as const satisfies readonly Option[];

export const METER_TYPES = [
  { id: "prepaid", label: "Prepaid" },
  { id: "postpaid", label: "Postpaid" },
] as const satisfies readonly Option[];

export type NetworkId = (typeof NETWORKS)[number]["id"];
export type CableProviderId = (typeof CABLE_PROVIDERS)[number]["id"];
export type MeterType = (typeof METER_TYPES)[number]["id"];

export function labelFor(options: readonly Option[], id: string) {
  return options.find(option => option.id === id)?.label ?? "";
}

export const LIMITS = {
  airtime: { min: 50, max: 50_000, quick: [100, 200, 500, 1000, 2000] },
  electricity: { min: 500, max: 200_000, quick: [1000, 2000, 5000, 10000] },
  funding: { min: 100, max: 500_000, quick: [1000, 2000, 5000, 10000, 20000] },
} as const;

export const BILL_SERVICES = [
  { href: "/bills/airtime", title: "Airtime", note: "MTN, Airtel, Glo and 9mobile", Icon: Smartphone },
  {
    href: "/bills/data",
    title: "Data bundles",
    note: "Pick a plan and see the price first",
    Icon: ChartNoAxesColumnIncreasing,
  },
  { href: "/bills/electricity", title: "Electricity", note: "Prepaid and postpaid meters", Icon: Zap },
  { href: "/bills/cable", title: "Cable TV", note: "DStv, GOtv and StarTimes", Icon: Tv },
] as const;

export const TRANSACTION_ICONS: Record<Transaction["type"], LucideIcon> = {
  airtime: Smartphone,
  data: ChartNoAxesColumnIncreasing,
  electricity: Zap,
  cable: Tv,
  funding: Plus,
};

export const ACTIVITY_FILTERS = [
  { id: "all", label: "All" },
  { id: "airtime", label: "Airtime" },
  { id: "data", label: "Data" },
  { id: "electricity", label: "Electricity" },
  { id: "cable", label: "Cable TV" },
  { id: "funding", label: "Top-ups" },
] as const satisfies readonly Option[];

export type ActivityFilter = (typeof ACTIVITY_FILTERS)[number]["id"];

export const TRANSACTION_TYPE_LABELS: Record<Transaction["type"], string> = {
  airtime: "Airtime",
  data: "Data bundle",
  electricity: "Electricity",
  cable: "Cable TV",
  funding: "Wallet top-up",
};
