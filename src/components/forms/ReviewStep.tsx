import { naira } from "@/lib/format";
import Button from "@/components/ui/Button";
import SummaryList, { type SummaryRow } from "@/components/ui/SummaryList";

type Props = {
  title: string;
  rows: SummaryRow[];
  amount: number;
  pending: boolean;
  onConfirm: () => void;
  onBack: () => void;
  backLabel?: string;
  children?: React.ReactNode;
};

export default function ReviewStep({
  title,
  rows,
  amount,
  pending,
  onConfirm,
  onBack,
  backLabel = "Edit details",
  children,
}: Props) {
  return (
    <>
      <h2 className="mb-3 text-lead font-semibold">{title}</h2>
      {children}
      <SummaryList rows={rows} className="mb-5" />
      <Button block disabled={pending} onClick={onConfirm}>
        {pending ? "Paying…" : `Confirm and pay ${naira(amount)}`}
      </Button>
      <Button block variant="ghost" disabled={pending} onClick={onBack} className="mt-2">
        {backLabel}
      </Button>
    </>
  );
}
