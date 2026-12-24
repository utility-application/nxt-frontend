"use client";

import { useActionState } from "react";
import { changePassword } from "@/lib/account-actions";
import type { FormState } from "@/lib/backend";
import PasswordField from "@/components/forms/PasswordField";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";

const initial: FormState = { fields: {}, values: {} };

export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  const { fields } = state;

  return (
    <form action={action} className="rounded-card border border-line bg-surface p-5">
      {state.message && <Alert className="mb-4">{state.message}</Alert>}
      <PasswordField
        label="Current password"
        name="current_password"
        autoComplete="current-password"
        error={fields.current_password}
        containerClassName="mb-4"
      />
      <PasswordField
        label="New password"
        name="new_password"
        autoComplete="new-password"
        error={fields.new_password}
        containerClassName="mb-4"
      />
      <PasswordField
        label="Confirm new password"
        name="confirm_password"
        autoComplete="new-password"
        error={fields.confirm_password}
      />
      <p className="-mt-2 mb-5 text-small text-muted">
        At least 8 characters. Other devices signed in to Gbam will be signed out.
      </p>
      <Button type="submit" block disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}
