"use client";

import { useId } from "react";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

export const PIN_LENGTH = 4;

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  name?: string;
  keypad?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

export default function PinInput({
  label,
  value,
  onChange,
  name,
  keypad = false,
  autoFocus = false,
  disabled = false,
  invalid = false,
  describedBy,
  className,
}: Props) {
  const id = useId();

  function update(next: string) {
    onChange(next.replace(/\D/g, "").slice(0, PIN_LENGTH));
  }

  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className={cn("relative mx-auto w-max", invalid && "animate-shake")}>
        <input
          id={id}
          name={name}
          type="password"
          inputMode={keypad ? "none" : "numeric"}
          autoComplete="off"
          pattern="\d{4}"
          maxLength={PIN_LENGTH}
          value={value}
          onChange={event => update(event.target.value)}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
        />
        <div aria-hidden className="flex gap-3">
          {Array.from({ length: PIN_LENGTH }, (_, index) => {
            const filled = index < value.length;
            const current = index === Math.min(value.length, PIN_LENGTH - 1);
            return (
              <span
                key={index}
                className={cn(
                  "grid size-14 place-items-center rounded-control border-2 bg-canvas transition",
                  invalid ? "border-danger" : "border-line",
                  current && !invalid && "peer-focus-visible:border-accent",
                  disabled && "opacity-60",
                )}
              >
                {filled && <span className="size-3.5 rounded-full bg-fg" />}
              </span>
            );
          })}
        </div>
      </div>

      {keypad && (
        <div className="mx-auto mt-6 grid max-w-64 grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map(key =>
            key === "" ? (
              <span key="blank" />
            ) : (
              <button
                key={key}
                type="button"
                disabled={disabled || (key !== "back" && value.length >= PIN_LENGTH)}
                onClick={() => update(key === "back" ? value.slice(0, -1) : value + key)}
                aria-label={key === "back" ? "Delete last digit" : key}
                className="grid h-14 place-items-center rounded-control text-title font-semibold transition hover:bg-soft active:scale-95 active:bg-soft disabled:opacity-40"
              >
                {key === "back" ? <Delete aria-hidden className="size-6" /> : key}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
