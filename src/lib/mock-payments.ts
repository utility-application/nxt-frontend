"use server";

import { createHmac } from "node:crypto";
import { redirect } from "next/navigation";
import { authed } from "./data";
import { mockCheckoutEnabled } from "./mock-checkout";
import type { Funding } from "./types";

const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

export async function completeMockPayment(input: {
    id: string;
    outcome: "success" | "failed" | "wrong_amount";
}): Promise<{ error: string } | undefined> {
    if (!mockCheckoutEnabled()) return { error: "The test checkout is turned off." };

    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!secret) {
        return { error: "PAYMENT_WEBHOOK_SECRET is missing from .env.local." };
    }

    const id = String(input.id ?? "");
    const funding = await authed<Funding>(`/api/v1/funding/${encodeURIComponent(id)}/`);
    if (!funding.ok) return { error: "We couldn’t find that payment." };


    const payload = {
        reference: funding.data.id,
        status: input.outcome === "failed" ? "failed" : "success",
        amount: input.outcome === "wrong_amount" ? 100 : funding.data.amount,
        provider_reference: `mock-${Date.now()}`,
    };


    const body = JSON.stringify(payload);
    const signature = createHmac("sha512", secret).update(body).digest("hex");

    let ok = false;
    let httpStatus = 0;
    try {
        const res = await fetch(`${BACKEND}/api/v1/funding/webhook/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Gateway-Signature": signature,
            },
            body,
            cache: "no-store",
        });
        ok = res.ok;
        httpStatus = res.status;
    } catch {
        return { error: "We couldn’t reach the server. Is Django running?" };
    }

    if (!ok) {
        return {
            error:
                httpStatus === 401
                    ? "Django rejected the signature. PAYMENT_WEBHOOK_SECRET must be identical in both .env files."
                    : `The webhook failed (status ${httpStatus}).`,
        };
    }

    redirect(`/add-money/${encodeURIComponent(funding.data.id)}`);
}