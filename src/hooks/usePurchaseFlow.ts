"use client";

import { useState, useTransition } from "react";
import { newKey } from "@/lib/purchase";
import type { PinProblem } from "@/lib/purchase-actions";

export type PinError = { message: string; code: PinProblem };

function errorOf(result: unknown) {
  if (result && typeof result === "object" && "error" in result && typeof result.error === "string") {
    return result.error;
  }
  return "";
}

function pinCodeOf(result: unknown): PinProblem | null {
  if (result && typeof result === "object" && "pin" in result && typeof result.pin === "string") {
    return result.pin as PinProblem;
  }
  return null;
}

export function usePurchaseFlow<Step extends string>(initialStep: Step) {
  const [step, setStep] = useState<Step>(initialStep);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [pinError, setPinError] = useState<PinError | null>(null);
  const [pending, startTransition] = useTransition();

  function goTo(next: Step, { freshKey = false, keepError = false } = {}) {
    if (freshKey) setKey(newKey());
    if (!keepError) setError("");
    setPinError(null);
    setStep(next);
  }

  function run<R>(action: () => Promise<R>, onResult?: (result: R) => void) {
    setError("");
    setPinError(null);
    startTransition(async () => {
      const result = await action();
      const message = errorOf(result);
      const pinCode = pinCodeOf(result);
      if (message && pinCode) setPinError({ message, code: pinCode });
      else if (message) setError(message);
      onResult?.(result);
    });
  }

  return { step, goTo, key, error, pinError, clearPinError: () => setPinError(null), pending, run };
}
