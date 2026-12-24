"use client";

import { useState } from "react";
import { CABLE_PROVIDERS, type CableProviderId, labelFor } from "@/content/services";
import { naira } from "@/lib/format";
import { buyCable, verifyCard } from "@/lib/purchase-actions";
import type { CablePlan } from "@/lib/types";
import { digitsOnly } from "@/lib/utils";
import { usePurchaseFlow } from "@/hooks/usePurchaseFlow";
import BalanceWarning from "@/components/BalanceWarning";
import ReviewStep from "@/components/forms/ReviewStep";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Callout from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import { OptionList, SegmentedControl } from "@/components/ui/Choices";
import { TextField } from "@/components/ui/Field";

type CardInfo = { customerName: string; currentPlan: string; dueDate: string; renewalAmount: number };
type Action = "renew" | "change";

function dueLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-NG", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(
    date,
  );
}

export default function CableForm({ plans, balance }: { plans: CablePlan[]; balance: number }) {
  const [provider, setProvider] = useState<CableProviderId>("dstv");
  const [card, setCard] = useState("");
  const [info, setInfo] = useState<CardInfo | null>(null);
  const [action, setAction] = useState<Action>("renew");
  const [planId, setPlanId] = useState("");
  const flow = usePurchaseFlow<"card" | "choose" | "review">("card");

  const providerLabel = labelFor(CABLE_PROVIDERS, provider);
  const providerPlans = plans.filter(p => p.provider === provider);
  const plan = providerPlans.find(p => p.id === planId);
  const cardOk = /^\d{10,11}$/.test(card);
  const renewing = action === "renew";
  const amount = renewing ? (info?.renewalAmount ?? 0) : (plan?.price ?? 0);
  const chosen = renewing ? Boolean(info) : Boolean(plan);
  const tooMuch = amount > balance;
  const planName = renewing ? (info?.currentPlan ?? "") : (plan?.name ?? "");

  function check() {
    flow.run(
      () => verifyCard({ provider, smartcard: card }),
      result => {
        if ("error" in result) return;
        setInfo(result);
        setAction("renew");
        setPlanId("");
        flow.goTo("choose");
      },
    );
  }

  function confirm(pin: string) {
    flow.run(
      () => buyCable({ provider, smartcard: card, action, planId, expectedAmount: amount, key: flow.key, pin }),
      result => {
        if (result && "priceChanged" in result && result.priceChanged) flow.goTo("card", { keepError: true });
      },
    );
  }

  return (
    <Card as="div">
      {flow.error && <Alert className="mb-4">{flow.error}</Alert>}

      {flow.step === "card" && (
        <>
          <SegmentedControl
            label="TV provider"
            options={CABLE_PROVIDERS}
            value={provider}
            onChange={setProvider}
            className="mb-5"
          />
          <TextField
            label="Smartcard number"
            inputMode="numeric"
            placeholder="e.g. 1234567890"
            value={card}
            onChange={e => setCard(digitsOnly(e.target.value, 11))}
            error={card && !cardOk ? "A smartcard number has 10 or 11 digits." : null}
          />
          <Button block disabled={!cardOk || flow.pending} onClick={check} className="mt-6">
            {flow.pending ? "Checking smartcard…" : "Check smartcard"}
          </Button>
        </>
      )}

      {flow.step === "choose" && info && (
        <>
          <Callout title={info.customerName} className="mb-5">
            {providerLabel} {info.currentPlan}
            {info.dueDate ? `, due ${dueLabel(info.dueDate)}` : ""}
          </Callout>

          <p className="mb-2 text-small font-medium">What would you like to do?</p>
          <OptionList<Action>
            label="Action"
            value={action}
            onChange={setAction}
            className="mb-4"
            options={[
              { id: "renew", label: `Renew ${info.currentPlan}`, detail: naira(info.renewalAmount) },
              { id: "change", label: "Change bouquet" },
            ]}
          />

          {!renewing &&
            (providerPlans.length === 0 ? (
              <p className="mb-4 text-small text-muted">No bouquets are available for {providerLabel} right now.</p>
            ) : (
              <OptionList
                label="Bouquet"
                value={planId}
                onChange={setPlanId}
                className="mb-4"
                options={providerPlans.map(p => ({ id: p.id, label: p.name, detail: naira(p.price) }))}
              />
            ))}

          <p className="text-small text-muted">Balance {naira(balance)}</p>
          {chosen && tooMuch && <BalanceWarning />}

          <Button
            block
            disabled={!chosen || tooMuch}
            onClick={() => flow.goTo("review", { freshKey: true })}
            className="mt-5"
          >
            Continue
          </Button>
          <Button block variant="ghost" onClick={() => flow.goTo("card")} className="mt-2">
            Not your smartcard? Start again
          </Button>
        </>
      )}

      {flow.step === "review" && info && (
        <ReviewStep
          title="Check your details"
          amount={amount}
          pending={flow.pending}
          pinError={flow.pinError}
          onPinClose={flow.clearPinError}
          onConfirm={confirm}
          onBack={() => flow.goTo("choose")}
          backLabel="Go back"
          rows={[
            { label: "Provider", value: providerLabel },
            { label: "Bouquet", value: planName },
            { label: "Type", value: renewing ? "Renewal" : "Change of bouquet" },
            { label: "Price", value: naira(amount) },
            { label: "Balance after", value: naira(balance - amount) },
          ]}
        >
          <Callout title={info.customerName} className="mb-4">
            Smartcard {card}
          </Callout>
        </ReviewStep>
      )}
    </Card>
  );
}
