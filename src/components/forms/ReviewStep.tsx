"use client";

import { useState } from "react";
import { naira } from "@/lib/format";
import type { PinError } from "@/hooks/usePurchaseFlow";
import PinSheet from "@/components/forms/PinSheet";
import Button from "@/components/ui/Button";
import SummaryList, { type SummaryRow } from "@/components/ui/SummaryList";

type Props = {
  title: string;
  rows: SummaryRow[];
  amount: number;
  pending: boolean;
  pinError: PinError | null;
  onConfirm: (pin: string) => void;
  onBack: () => void;
  onPinClose?: () => void;
  backLabel?: string;
  children?: React.ReactNode;
};

export default function ReviewStep({
  title,
  rows,
  amount,
  pending,
  pinError,
  onConfirm,
  onBack,
  onPinClose,
  backLabel = "Edit details",
  children,
}: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [wasPending, setWasPending] = useState(pending);

  if (pending !== wasPending) {
    setWasPending(pending);
    if (!pending && !pinError) setSheetOpen(false);
  }

  function closeSheet() {
    setSheetOpen(false);
    onPinClose?.();
  }

  return (
    <>
      <h2 className="mb-3 text-lead font-semibold">{title}</h2>
      {children}
      <SummaryList rows={rows} className="mb-5" />
      <Button block disabled={pending} onClick={() => setSheetOpen(true)}>
        {pending ? "Paying…" : `Confirm and pay ${naira(amount)}`}
      </Button>
      <Button block variant="ghost" disabled={pending} onClick={onBack} className="mt-2">
        {backLabel}
      </Button>
      <PinSheet
        open={sheetOpen}
        amount={amount}
        pending={pending}
        problem={pinError}
        onSubmit={onConfirm}
        onClose={closeSheet}
      />
    </>
  );
}
