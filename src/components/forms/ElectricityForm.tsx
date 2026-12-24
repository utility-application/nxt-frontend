"use client";

import { useState } from "react";
import { LIMITS, METER_TYPES, type MeterType, labelFor } from "@/content/services";
import { naira } from "@/lib/format";
import { amountError } from "@/lib/purchase";
import { buyElectricity, verifyMeter } from "@/lib/purchase-actions";
import type { Disco } from "@/lib/types";
import { digitsOnly } from "@/lib/utils";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import BalanceWarning from "@/components/BalanceWarning";
import ReviewStep from "@/components/forms/ReviewStep";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Callout from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import { QuickAmounts, SegmentedControl } from "@/components/ui/Choices";
import { FieldError, SelectField, TextField } from "@/components/ui/Field";

const limits = LIMITS.electricity;

export default function ElectricityForm({ discos, balance }: { discos: Disco[]; balance: number }) {
  const [disco, setDisco] = useState("");
  const [meterType, setMeterType] = useState<MeterType>("prepaid");
  const [meter, setMeter] = useState("");
  const [amount, setAmount] = useState("");
  const [customer, setCustomer] = useState({ name: "", address: "" });
  const flow = usePurchaseFlow<"form" | "review">("form");

  const value = Number(amount) || 0;
  const kobo = value * 100;
  const meterOk = /^\d{10,13}$/.test(meter);
  const invalidAmount = amountError(value, limits);
  const tooMuch = !invalidAmount && kobo > balance;
  const canVerify = Boolean(disco) && meterOk && !invalidAmount && !tooMuch;

  function verify() {
    flow.run(
      () => verifyMeter({ disco, meterNumber: meter, meterType }),
      result => {
        if ("error" in result) return;
        setCustomer({ name: result.customerName, address: result.address });
        flow.goTo("review", { freshKey: true });
      },
    );
  }

  function confirm(pin: string) {
    flow.run(() => buyElectricity({ disco, meterNumber: meter, meterType, amount: value, key: flow.key, pin }));
  }

  return (
    <Card as="div">
      {flow.error && <Alert className="mb-4">{flow.error}</Alert>}

      {flow.step === "form" ? (
        <>
          <SelectField
            label="Electricity company"
            value={disco}
            onChange={e => setDisco(e.target.value)}
            containerClassName="mb-5"
          >
            <option value="">Choose your company</option>
            {discos.map(d => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </SelectField>

          <SegmentedControl
            label="Meter type"
            options={METER_TYPES}
            value={meterType}
            onChange={setMeterType}
            className="mb-5"
          />

          <TextField
            label="Meter number"
            inputMode="numeric"
            placeholder="e.g. 12345678901"
            value={meter}
            onChange={e => setMeter(digitsOnly(e.target.value, 13))}
            error={meter && !meterOk ? "A meter number has 10 to 13 digits." : null}
            containerClassName="mb-5"
          />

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
          {tooMuch && <BalanceWarning />}

          <Button block disabled={!canVerify || flow.pending} onClick={verify} className="mt-6">
            {flow.pending ? "Checking meter…" : "Verify meter"}
          </Button>
        </>
      ) : (
        <ReviewStep
          title="Is this the right meter?"
          amount={kobo}
          pending={flow.pending}
          pinError={flow.pinError}
          onPinClose={flow.clearPinError}
          onConfirm={confirm}
          onBack={() => flow.goTo("form")}
          backLabel="Not my meter? Edit details"
          rows={[
            { label: "Company", value: discos.find(d => d.id === disco)?.name ?? "" },
            { label: "Meter type", value: labelFor(METER_TYPES, meterType) },
            { label: "Meter number", value: meter },
            { label: "Amount", value: naira(kobo) },
            { label: "Balance after", value: naira(balance - kobo) },
          ]}
        >
          <Callout title={customer.name} className="mb-4">
            {customer.address}
          </Callout>
        </ReviewStep>
      )}
    </Card>
  );
}
