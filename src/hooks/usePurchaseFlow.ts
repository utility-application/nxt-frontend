"use client";

import { useState, useTransition } from "react";
import { newKey } from "@/lib/purchase";

function errorOf(result: unknown) {
  if (result && typeof result === "object" && "error" in result && typeof result.error === "string") {
    return result.error;
  }
  return "";
}

export function usePurchaseFlow<Step extends string>(initialStep: Step) {
  const [step, setStep] = useState<Step>(initialStep);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function goTo(next: Step, { freshKey = false, keepError = false } = {}) {
    if (freshKey) setKey(newKey());
    if (!keepError) setError("");
    setStep(next);
  }

  function run<R>(action: () => Promise<R>, onResult?: (result: R) => void) {
    setError("");
    startTransition(async () => {
      const result = await action();
      const message = errorOf(result);
      if (message) setError(message);
      onResult?.(result);
    });
  }

  return { step, goTo, key, error, pending, run };
}
