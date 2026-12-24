"use client";

import { useState, useTransition } from "react";
import { naira } from "@/lib/format";
import { completeMockPayment } from "@/lib/mock-payments";
import Brand from "@/components/Brand";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";

type Outcome = "success" | "failed" | "wrong_amount";

export default function MockCheckout({ id, amount }: { id: string; amount: number }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run(outcome: Outcome) {
    setError("");
    startTransition(async () => {
      const result = await completeMockPayment({ id, outcome });
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="rounded-card border-2 border-dashed border-accent bg-surface p-6">
      <Alert tone="wait" className="mb-4">
        Test mode. This page stands in for the payment provider, and no real money moves.
      </Alert>

      <Brand size="md" />
      <h1 className="mt-4 text-title font-bold">Pay Gbam</h1>
      <p className="mt-3 text-figure font-bold tabular-nums">{naira(amount)}</p>

      {error && <Alert className="mt-4">{error}</Alert>}

      <Button block disabled={pending} onClick={() => run("success")} className="mt-6">
        {pending ? "Processing…" : `Pay ${naira(amount)}`}
      </Button>
      <Button block variant="secondary" disabled={pending} onClick={() => run("failed")} className="mt-3">
        Make the payment fail
      </Button>
      <Button
        block
        variant="ghost"
        disabled={pending}
        onClick={() => run("wrong_amount")}
        className="mt-3 text-small text-muted underline"
      >
        Report a wrong amount (tests our safety check)
      </Button>
    </div>
  );
}
