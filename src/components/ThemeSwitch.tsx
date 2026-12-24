"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, currentTheme, subscribeTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ThemeSwitch({ labelledBy }: { labelledBy: string }) {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => currentTheme() === "dark",
    () => false,
  );

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-labelledby={labelledBy}
      onClick={() => applyTheme(dark ? "light" : "dark")}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full border transition-colors",
        dark ? "border-brand bg-brand" : "border-line bg-soft",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-0.5 size-6 -translate-y-1/2 rounded-full bg-surface shadow-card transition-transform",
          dark && "translate-x-6",
        )}
      />
    </button>
  );
}
