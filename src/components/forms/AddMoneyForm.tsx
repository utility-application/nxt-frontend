"use client";

import { useState, useTransition } from "react";
import { LIMITS } from "@/content/services";
import { naira } from "@/lib/format";
import { startFunding } from "@/lib/funding-actions";
import { amountError } from "@/lib/purchase";
import { digitsOnly } from "@/lib/utils";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { QuickAmounts } from "@/components/ui/Choices";
import { FieldError, TextField } from "@/components/ui/Field";

const limits = LIMITS.funding;

export default function AddMoneyForm({ balance }: { balance: number }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const value = Number(amount) || 0;
  const invalidAmount = amountError(value, limits);

  function submit() {
    setError("");
    startTransition(async () => {
      const result = await startFunding({ amount: value });
      if (result?.error) setError(result.error);
    });
  }

  return (
    <Card as="div">
      {error && <Alert className="mb-4">{error}</Alert>}

      <TextField
        label="Amount"
        aside={`Balance ${naira(balance)}`}
        inputMode="numeric"
        placeholder="0"
        prefix="₦"
        value={amount}
        onChange={e => setAmount(digitsOnly(e.target.value, 6))}
      />
      <QuickAmounts amounts={limits.quick} onPick={pick => setAmount(String(pick))} />

      {amount && invalidAmount && <FieldError>{invalidAmount}</FieldError>}
      {!invalidAmount && (
        <p className="mt-3 text-small text-muted">
          Your balance will be {naira(balance + value * 100)} once the payment is confirmed.
        </p>
      )}

      <Button block disabled={Boolean(invalidAmount) || pending} onClick={submit} className="mt-6">
        {pending ? "Starting payment…" : "Continue to payment"}
      </Button>
    </Card>
  );
}
