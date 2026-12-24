"use server";

import { redirect } from "next/navigation";
import { CABLE_PROVIDERS, LIMITS, METER_TYPES, NETWORKS } from "@/content/services";
import { type ApiResult, errorsFrom } from "./backend";
import { authed } from "./data";
import { naira } from "./format";
import { wasNeverCharged } from "./transactions";
import type { Transaction } from "./types";

const NETWORK_IDS: string[] = NETWORKS.map(n => n.id);
const METER_TYPE_IDS: string[] = METER_TYPES.map(m => m.id);
const CABLE_PROVIDER_IDS: string[] = CABLE_PROVIDERS.map(c => c.id);

export type PinProblem = "pin_invalid" | "pin_locked" | "pin_not_set";
export type PurchaseResult = { error: string; pin?: PinProblem } | undefined;
export type CablePurchaseResult = { error: string; pin?: PinProblem; priceChanged?: boolean } | undefined;

const PIN_PROBLEMS: PinProblem[] = ["pin_invalid", "pin_locked", "pin_not_set"];
const PIN_FORMAT = /^\d{4}$/;
const BAD_PIN_FORMAT = { error: "Enter your 4-digit PIN.", pin: "pin_invalid" } as const;

function pinProblem(res: ApiResult<unknown>): PurchaseResult {
  if (res.status !== 403) return undefined;
  const data = res.data as { code?: string; detail?: string; attempts_left?: number } | null;
  const code = PIN_PROBLEMS.find(problem => problem === data?.code);
  if (!code) return undefined;
  if (code === "pin_invalid" && typeof data?.attempts_left === "number") {
    const left = data.attempts_left;
    return { error: `Wrong PIN. You have ${left} ${left === 1 ? "try" : "tries"} left.`, pin: code };
  }
  return { error: data?.detail || "Check your PIN and try again.", pin: code };
}
export type VerifyResult = { error: string } | { customerName: string; address: string };
export type CardResult =
  | { error: string }
  | {
      customerName: string;
      currentPlan: string;
      dueDate: string;
      renewalAmount: number;
    };

function isTransaction(data: unknown): data is Transaction {
  const d = data as { id?: unknown; status?: unknown } | null;
  return typeof d === "object" && d !== null && typeof d.id === "string" && typeof d.status === "string";
}

function finish(res: ApiResult<unknown>): PurchaseResult {
  const pin = pinProblem(res);
  if (pin) return pin;
  const data = res.data;

  if (isTransaction(data)) {
    if (data.status === "failed" && wasNeverCharged(data)) {
      return { error: data.status_message || "You don’t have enough balance." };
    }
    redirect(`/transactions/${data.id}`);
  }

  if (res.status === 0) {
    return {
      error: "We couldn’t confirm this purchase. Check your activity before trying again.",
    };
  }
  if (res.status === 409) {
    return { error: "This request was already used. Please start again." };
  }

  const { message, fields } = errorsFrom(data);
  return { error: message ?? Object.values(fields)[0] ?? "Something went wrong." };
}

export async function buyAirtime(input: {
  network: string;
  phone: string;
  amount: number;
  key: string;
  pin: string;
}): Promise<PurchaseResult> {
  const phone = String(input.phone ?? "").trim();
  const amount = Number(input.amount);
  const key = String(input.key ?? "");

  if (!NETWORK_IDS.includes(input.network)) return { error: "Choose a network." };
  if (!phone) return { error: "Enter the phone number." };
  if (!Number.isInteger(amount) || amount < LIMITS.airtime.min || amount > LIMITS.airtime.max) {
    return { error: "Enter an amount between ₦50 and ₦50,000." };
  }
  if (!key || key.length > 100) {
    return { error: "Something went wrong. Please try again." };
  }
  if (!PIN_FORMAT.test(String(input.pin ?? ""))) return BAD_PIN_FORMAT;

  const res = await authed<unknown>("/api/v1/airtime/purchase/", {
    body: { network: input.network, phone_number: phone, amount: amount * 100, pin: input.pin },
    headers: { "Idempotency-Key": key },
  });
  return finish(res);
}

export async function buyData(input: {
  planId: string;
  phone: string;
  key: string;
  pin: string;
}): Promise<PurchaseResult> {
  const planId = String(input.planId ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const key = String(input.key ?? "");

  if (!planId) return { error: "Choose a data plan." };
  if (!phone) return { error: "Enter the phone number." };
  if (!key || key.length > 100) {
    return { error: "Something went wrong. Please try again." };
  }
  if (!PIN_FORMAT.test(String(input.pin ?? ""))) return BAD_PIN_FORMAT;

  const res = await authed<unknown>("/api/v1/data/purchase/", {
    body: { plan_id: planId, phone_number: phone, pin: input.pin },
    headers: { "Idempotency-Key": key },
  });

  if (res.status === 404) {
    return {
      error: "That plan isn’t available any more. Go back and choose another.",
    };
  }
  return finish(res);
}

export async function verifyMeter(input: {
  disco: string;
  meterNumber: string;
  meterType: string;
}): Promise<VerifyResult> {
  const disco = String(input.disco ?? "").trim();
  const meterNumber = String(input.meterNumber ?? "").replace(/[\s-]/g, "");
  const meterType = String(input.meterType ?? "");

  if (!disco) return { error: "Choose your electricity company." };
  if (!METER_TYPE_IDS.includes(meterType)) return { error: "Choose prepaid or postpaid." };
  if (!/^\d{10,13}$/.test(meterNumber)) {
    return { error: "Enter a valid meter number (10 to 13 digits)." };
  }

  const res = await authed<{ customer_name?: string; address?: string }>("/api/v1/electricity/verify/", {
    body: { disco, meter_number: meterNumber, meter_type: meterType },
  });

  if (res.ok) {
    return {
      customerName: res.data.customer_name ?? "",
      address: res.data.address ?? "",
    };
  }
  if (res.status === 429) {
    return { error: "Too many checks. Please wait a minute and try again." };
  }
  if (res.status === 503) {
    return { error: "We can’t check meters right now. Please try again in a moment." };
  }
  if (res.status === 0) {
    return { error: "We couldn’t reach the server. Please try again." };
  }
  const { message, fields } = errorsFrom(res.data);
  return {
    error: message ?? Object.values(fields)[0] ?? "We couldn’t verify that meter.",
  };
}

export async function buyElectricity(input: {
  disco: string;
  meterNumber: string;
  meterType: string;
  amount: number;
  key: string;
  pin: string;
}): Promise<PurchaseResult> {
  const disco = String(input.disco ?? "").trim();
  const meterNumber = String(input.meterNumber ?? "").replace(/[\s-]/g, "");
  const meterType = String(input.meterType ?? "");
  const amount = Number(input.amount);
  const key = String(input.key ?? "");

  if (!disco) return { error: "Choose your electricity company." };
  if (!METER_TYPE_IDS.includes(meterType)) return { error: "Choose prepaid or postpaid." };
  if (!/^\d{10,13}$/.test(meterNumber)) {
    return { error: "Enter a valid meter number (10 to 13 digits)." };
  }
  if (!Number.isInteger(amount) || amount < LIMITS.electricity.min || amount > LIMITS.electricity.max) {
    return { error: "Enter an amount between ₦500 and ₦200,000." };
  }
  if (!key || key.length > 100) {
    return { error: "Something went wrong. Please try again." };
  }
  if (!PIN_FORMAT.test(String(input.pin ?? ""))) return BAD_PIN_FORMAT;

  const res = await authed<unknown>("/api/v1/electricity/purchase/", {
    body: {
      disco,
      meter_number: meterNumber,
      meter_type: meterType,
      amount: amount * 100,
      pin: input.pin,
    },
    headers: { "Idempotency-Key": key },
  });
  return finish(res);
}

export async function verifyCard(input: { provider: string; smartcard: string }): Promise<CardResult> {
  const provider = String(input.provider ?? "");
  const smartcard = String(input.smartcard ?? "").replace(/[\s-]/g, "");

  if (!CABLE_PROVIDER_IDS.includes(provider)) return { error: "Choose your TV provider." };
  if (!/^\d{10,11}$/.test(smartcard)) {
    return { error: "Enter a valid smartcard number (10 or 11 digits)." };
  }

  const res = await authed<{
    customer_name?: string;
    current_plan?: string;
    due_date?: string;
    renewal_amount?: number;
  }>("/api/v1/cable/verify/", {
    body: { provider, smartcard_number: smartcard },
  });

  if (res.ok) {
    return {
      customerName: res.data.customer_name ?? "",
      currentPlan: res.data.current_plan ?? "",
      dueDate: res.data.due_date ?? "",
      renewalAmount: Number(res.data.renewal_amount ?? 0),
    };
  }
  if (res.status === 429) {
    return { error: "Too many checks. Please wait a minute and try again." };
  }
  if (res.status === 503) {
    return { error: "We can’t check smartcards right now. Please try again in a moment." };
  }
  if (res.status === 0) {
    return { error: "We couldn’t reach the server. Please try again." };
  }
  const { message, fields } = errorsFrom(res.data);
  return {
    error: message ?? Object.values(fields)[0] ?? "We couldn’t verify that smartcard.",
  };
}

export async function buyCable(input: {
  provider: string;
  smartcard: string;
  action: "renew" | "change";
  planId: string;
  expectedAmount: number;
  key: string;
  pin: string;
}): Promise<CablePurchaseResult> {
  const provider = String(input.provider ?? "");
  const smartcard = String(input.smartcard ?? "").replace(/[\s-]/g, "");
  const action = input.action;
  const planId = String(input.planId ?? "").trim();
  const expected = Number(input.expectedAmount);
  const key = String(input.key ?? "");

  if (!CABLE_PROVIDER_IDS.includes(provider)) return { error: "Choose your TV provider." };
  if (!/^\d{10,11}$/.test(smartcard)) {
    return { error: "Enter a valid smartcard number (10 or 11 digits)." };
  }
  if (action !== "renew" && action !== "change") {
    return { error: "Choose renew or change bouquet." };
  }
  if (action === "change" && !planId) return { error: "Choose a bouquet." };
  if (!Number.isInteger(expected) || expected <= 0) {
    return { error: "Something went wrong. Please try again." };
  }
  if (!key || key.length > 100) {
    return { error: "Something went wrong. Please try again." };
  }
  if (!PIN_FORMAT.test(String(input.pin ?? ""))) return BAD_PIN_FORMAT;

  const res = await authed<unknown>("/api/v1/cable/purchase/", {
    body: {
      provider,
      smartcard_number: smartcard,
      action,
      plan_id: action === "change" ? planId : "",
      expected_amount: expected,
      pin: input.pin,
    },
    headers: { "Idempotency-Key": key },
  });

  const pin = pinProblem(res);
  if (pin) return pin;

  const data = res.data as { code?: string; amount?: number } | null;
  if (res.status === 409 && data?.code === "price_changed") {
    return {
      error: `The price changed to ${naira(Number(data.amount))}. Please check your smartcard again to see the new price.`,
      priceChanged: true,
    };
  }
  if (res.status === 404) {
    return { error: "That bouquet isn’t available any more. Please choose another." };
  }
  if (res.status === 503) {
    return { error: "We can’t check smartcards right now. Please try again in a moment." };
  }
  return finish(res);
}
