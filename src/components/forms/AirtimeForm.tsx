"use client";

import { useState } from "react";
import { LIMITS, NETWORKS, type NetworkId, labelFor } from "@/content/services";
import { naira } from "@/lib/format";
import { amountError, isValidPhone } from "@/lib/purchase";
import { buyAirtime } from "@/lib/purchase-actions";
import { digitsOnly } from "@/lib/utils";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import BalanceWarning from "@/components/BalanceWarning";
import ReviewStep from "@/components/forms/ReviewStep";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { QuickAmounts, SegmentedControl } from "@/components/ui/Choices";
import { FieldError, TextField } from "@/components/ui/Field";

const limits = LIMITS.airtime;

export default function AirtimeForm({ balance }: { balance: number }) {
  const [network, setNetwork] = useState<NetworkId>("mtn");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const flow = usePurchaseFlow<"form" | "review">("form");

  const value = Number(amount) || 0;
  const kobo = value * 100;
  const phoneOk = isValidPhone(phone);
  const invalidAmount = amountError(value, limits);
  const tooMuch = !invalidAmount && kobo > balance;
  const canContinue = phoneOk && !invalidAmount && !tooMuch;

  function confirm(pin: string) {
    flow.run(() => buyAirtime({ network, phone, amount: value, key: flow.key, pin }));
  }

  return (
    <Card as="div">
      {flow.error && <Alert className="mb-4">{flow.error}</Alert>}

      {flow.step === "form" ? (
        <>
          <SegmentedControl label="Network" options={NETWORKS} value={network} onChange={setNetwork} className="mb-5" />

          <TextField
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0801 234 5678"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            error={phone && !phoneOk ? "Enter a valid Nigerian phone number." : null}
            containerClassName="mb-5"
          />

          <TextField
            label="Amount"
            aside={`Balance ${naira(balance)}`}
            inputMode="numeric"
            placeholder="0"
            prefix="₦"
            value={amount}
            onChange={e => setAmount(digitsOnly(e.target.value, 5))}
          />
          <QuickAmounts amounts={limits.quick} onPick={pick => setAmount(String(pick))} />

          {amount && invalidAmount && <FieldError>{invalidAmount}</FieldError>}
          {tooMuch && <BalanceWarning />}

          <Button
            block
            disabled={!canContinue}
            onClick={() => flow.goTo("review", { freshKey: true })}
            className="mt-6"
          >
            Continue
          </Button>
        </>
      ) : (
        <ReviewStep
          title="Check your details"
          amount={kobo}
          pending={flow.pending}
          pinError={flow.pinError}
          onPinClose={flow.clearPinError}
          onConfirm={confirm}
          onBack={() => flow.goTo("form")}
          rows={[
            { label: "Network", value: labelFor(NETWORKS, network) },
            { label: "Phone number", value: phone },
            { label: "Amount", value: naira(kobo) },
            { label: "Balance after", value: naira(balance - kobo) },
          ]}
        />
      )}
    </Card>
  );
}
