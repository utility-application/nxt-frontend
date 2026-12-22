import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type SegmentedOption<T extends string> = { id: T; label: string; disabled?: boolean };

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentedControl<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  return (
    <div className={className}>
      <p className="mb-2 text-small font-medium">{label}</p>
      <div
        role="group"
        aria-label={label}
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map(option => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              disabled={option.disabled}
              aria-pressed={selected}
              onClick={() => onChange(option.id)}
              className={cn(
                "min-h-11 rounded-control border text-small font-semibold transition disabled:opacity-40",
                selected ? "border-brand bg-brand text-on-brand" : "border-line bg-canvas hover:border-accent/50",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type ListOption<T extends string> = { id: T; label: string; detail?: string };

type OptionListProps<T extends string> = {
  label: string;
  options: readonly ListOption<T>[];
  value: T | "";
  onChange: (value: T) => void;
  className?: string;
};

export function OptionList<T extends string>({ label, options, value, onChange, className }: OptionListProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("space-y-2", className)}>
      {options.map(option => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-control border px-4 py-3 text-left transition",
              selected ? "border-accent bg-soft" : "border-line bg-canvas hover:border-accent/50",
            )}
          >
            <span className="font-semibold">{option.label}</span>
            <span className="flex items-center gap-2 font-semibold tabular-nums">
              {option.detail}
              {selected && <Check aria-hidden className="size-4 text-accent" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

type QuickAmountsProps = { amounts: readonly number[]; onPick: (amount: number) => void };

export function QuickAmounts({ amounts, onPick }: QuickAmountsProps) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {amounts.map(amount => (
        <button
          key={amount}
          type="button"
          onClick={() => onPick(amount)}
          className="rounded-full bg-soft px-3.5 py-1.5 text-small font-semibold transition hover:brightness-95 active:scale-95"
        >
          ₦{amount.toLocaleString("en-NG")}
        </button>
      ))}
    </div>
  );
}
