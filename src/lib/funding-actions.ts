"use server";

import { redirect } from "next/navigation";
import { LIMITS } from "@/content/services";
import { errorsFrom } from "./backend";
import { authed } from "./data";

export type StartResult = { error: string } | undefined;

export async function startFunding(input: { amount: number }): Promise<StartResult> {
  const amount = Number(input.amount);

  if (!Number.isInteger(amount) || amount < LIMITS.funding.min || amount > LIMITS.funding.max) {
    return { error: "Enter an amount between ₦100 and ₦500,000." };
  }

  const res = await authed<{ checkout_url?: string }>("/api/v1/funding/initiate/", {
    body: { amount: amount * 100 },
  });

  if (!res.ok) {
    if (res.status === 0) {
      return { error: "We couldn’t reach the server. Please try again." };
    }
    const { message, fields } = errorsFrom(res.data);
    return { error: message ?? Object.values(fields)[0] ?? "Something went wrong." };
  }

  const url = res.data.checkout_url;
  if (!url) return { error: "We couldn’t start the payment. Please try again." };

  const target = URL.canParse(url) ? new URL(url) : null;
  if (target?.hostname === "localhost") redirect(target.pathname);
  if (target?.protocol !== "https:" || target.hostname !== "checkout.paystack.com") {
    return { error: "We couldn’t start the payment. Please try again." };
  }
  redirect(url);
}
