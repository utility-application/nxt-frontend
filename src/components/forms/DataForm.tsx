"use client";

import { useState } from "react";
import { NETWORKS, type NetworkId, labelFor } from "@/content/services";
import { naira } from "@/lib/format";
import { isValidPhone } from "@/lib/purchase";
import { buyData } from "@/lib/purchase-actions";
import type { DataPlan } from "@/lib/types";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import BalanceWarning from "@/components/BalanceWarning";
import ReviewStep from "@/components/forms/ReviewStep";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { OptionList, SegmentedControl } from "@/components/ui/Choices";
import { TextField } from "@/components/ui/Field";

export default function DataForm({ plans, balance }: { plans: DataPlan[]; balance: number }) {
  const [network, setNetwork] = useState<NetworkId>(
    NETWORKS.find(n => plans.some(p => p.network === n.id))?.id ?? "mtn",
  );
  const [planId, setPlanId] = useState("");
  const [phone, setPhone] = useState("");
  const flow = usePurchaseFlow<"form" | "review">("form");

  if (plans.length === 0) {
    return (
      <Card as="div" className="text-muted">
        No data plans are available right now. Please check back soon.
      </Card>
    );
  }

  const networkOptions = NETWORKS.map(n => ({ ...n, disabled: !plans.some(p => p.network === n.id) }));
  const planOptions = plans
    .filter(p => p.network === network)
    .map(p => ({ id: p.id, label: p.name, detail: naira(p.price) }));
  const plan = plans.find(p => p.id === planId);
  const price = plan?.price ?? 0;
  const phoneOk = isValidPhone(phone);
  const tooMuch = price > balance;
  const canContinue = Boolean(plan) && phoneOk && !tooMuch;

  function chooseNetwork(next: NetworkId) {
    setNetwork(next);
    setPlanId("");
  }

  function confirm(pin: string) {
    flow.run(() => buyData({ planId, phone, key: flow.key, pin }));
  }

  return (
    <Card as="div">
      {flow.error && <Alert className="mb-4">{flow.error}</Alert>}

      {flow.step === "form" ? (
        <>
          <SegmentedControl
            label="Network"
            options={networkOptions}
            value={network}
            onChange={chooseNetwork}
            className="mb-5"
          />

          <p className="mb-2 text-small font-medium">Plan</p>
          <OptionList label="Data plan" options={planOptions} value={planId} onChange={setPlanId} className="mb-5" />

          <TextField
            label="Phone number"
            aside={`Balance ${naira(balance)}`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0801 234 5678"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            error={phone && !phoneOk ? "Enter a valid Nigerian phone number." : null}
          />

          {plan && tooMuch && <BalanceWarning />}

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
          amount={price}
          pending={flow.pending}
          pinError={flow.pinError}
          onPinClose={flow.clearPinError}
          onConfirm={confirm}
          onBack={() => flow.goTo("form")}
          rows={[
            { label: "Network", value: labelFor(NETWORKS, network) },
            { label: "Plan", value: plan?.name ?? "" },
            { label: "Phone number", value: phone },
            { label: "Price", value: naira(price) },
            { label: "Balance after", value: naira(balance - price) },
          ]}
        />
      )}
    </Card>
  );
}
