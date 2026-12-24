"use client";

import { useActionState, useState } from "react";
import { setTransactionPin } from "@/lib/account-actions";
import type { FormState } from "@/lib/backend";
import PasswordField from "@/components/forms/PasswordField";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Field";
import PinInput, { PIN_LENGTH } from "@/components/ui/PinInput";

const initial: FormState = { fields: {}, values: {} };

export default function SetPinForm({ hasPin }: { hasPin: boolean }) {
  const [state, action, pending] = useActionState(setTransactionPin, initial);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [shownState, setShownState] = useState(state);
  const { fields } = state;

  if (state !== shownState) {
    setShownState(state);
    setPin("");
    setConfirm("");
  }

  const ready = pin.length === PIN_LENGTH && confirm.length === PIN_LENGTH;

  return (
    <form action={action} className="rounded-card border border-line bg-surface p-5">
      {state.message && <Alert className="mb-4">{state.message}</Alert>}

      <PasswordField
        label="Account password"
        name="password"
        autoComplete="current-password"
        error={fields.password}
        containerClassName="mb-6"
      />

      <p id="new-pin-label" className="mb-2.5 text-center font-semibold">
        {hasPin ? "New 4-digit PIN" : "Choose a 4-digit PIN"}
      </p>
      <PinInput
        label={hasPin ? "New 4-digit PIN" : "Choose a 4-digit PIN"}
        name="pin"
        value={pin}
        onChange={setPin}
        invalid={Boolean(fields.pin)}
        describedBy={fields.pin ? "pin-error" : undefined}
      />
      {fields.pin && (
        <div id="pin-error" className="text-center">
          <FieldError>{fields.pin}</FieldError>
        </div>
      )}

      <p className="mt-6 mb-2.5 text-center font-semibold">Confirm PIN</p>
      <PinInput
        label="Confirm PIN"
        name="confirm_pin"
        value={confirm}
        onChange={setConfirm}
        invalid={Boolean(fields.confirm_pin)}
        describedBy={fields.confirm_pin ? "confirm-pin-error" : undefined}
      />
      {fields.confirm_pin && (
        <div id="confirm-pin-error" className="text-center">
          <FieldError>{fields.confirm_pin}</FieldError>
        </div>
      )}

      <p className="mt-6 mb-5 text-center text-small text-muted">
        You’ll enter this PIN every time you pay. Don’t use your birthday or 1234.
      </p>
      <Button type="submit" block disabled={pending || !ready}>
        {pending ? "Saving…" : hasPin ? "Change PIN" : "Set PIN"}
      </Button>
    </form>
  );
}
