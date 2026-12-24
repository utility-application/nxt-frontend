"use client";

import { Moon, Sun } from "lucide-react";
import { applyTheme, currentTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => applyTheme(currentTheme() === "dark" ? "light" : "dark")}
      aria-label="Switch between light and dark theme"
      className={cn("grid size-10 place-items-center rounded-full transition active:scale-95", className)}
    >
      <Moon aria-hidden className="size-5 dark:hidden" />
      <Sun aria-hidden className="hidden size-5 dark:block" />
    </button>
  );
}
