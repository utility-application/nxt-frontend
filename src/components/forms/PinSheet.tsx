"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { naira } from "@/lib/format";
import type { PinProblem } from "@/lib/purchase-actions";
import Button, { buttonStyles } from "@/components/ui/Button";
import PinInput, { PIN_LENGTH } from "@/components/ui/PinInput";

type Props = {
  open: boolean;
  amount: number;
  pending: boolean;
  problem: { message: string; code: PinProblem } | null;
  onSubmit: (pin: string) => void;
  onClose: () => void;
};

export default function PinSheet({ open, amount, pending, problem, onSubmit, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pin, setPin] = useState("");
  const [shownProblem, setShownProblem] = useState(problem);

  if (problem !== shownProblem) {
    setShownProblem(problem);
    if (problem) setPin("");
  }

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  function change(next: string) {
    setPin(next);
    if (next.length === PIN_LENGTH && !pending) onSubmit(next);
  }

  const blocked = problem?.code === "pin_not_set" || problem?.code === "pin_locked";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="pin-sheet-title"
      aria-describedby="pin-sheet-hint"
      onCancel={event => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClick={event => event.target === event.currentTarget && !pending && onClose()}
      onClose={() => setPin("")}
      className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-card bg-surface p-6 text-fg shadow-float backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
    >
      <h2 id="pin-sheet-title" className="text-center text-lead font-semibold">
        Enter your transaction PIN
      </h2>
      <p id="pin-sheet-hint" className="mt-1 mb-5 text-center text-small text-muted">
        To pay {naira(amount)}
      </p>

      {blocked ? (
        <div className="text-center">
          <p role="alert" className="text-danger">
            {problem.message}
          </p>
          <Link href="/profile/pin" className={buttonStyles({ className: "mt-4 w-full" })}>
            {problem.code === "pin_not_set" ? "Set your PIN" : "Reset your PIN"}
          </Link>
        </div>
      ) : (
        <>
          <PinInput
            label="Transaction PIN"
            value={pin}
            onChange={change}
            keypad
            autoFocus
            disabled={pending}
            invalid={Boolean(problem) && pin.length === 0}
            describedBy={problem ? "pin-sheet-error" : undefined}
          />
          <p id="pin-sheet-error" role="alert" className="mt-3 min-h-5 text-center text-small text-danger">
            {problem?.message}
          </p>
          {pending && (
            <p className="mt-1 flex items-center justify-center gap-2 text-small text-muted">
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
              Paying…
            </p>
          )}
          <Link href="/profile/pin" className="mt-3 block text-center text-small font-semibold text-accent">
            Forgot PIN?
          </Link>
        </>
      )}

      <Button block variant="ghost" className="mt-3" disabled={pending} onClick={onClose}>
        Cancel
      </Button>
    </dialog>
  );
}
