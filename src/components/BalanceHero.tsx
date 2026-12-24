"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, LogOut } from "lucide-react";
import { logout } from "@/lib/auth-actions";
import RingPattern from "@/components/RingPattern";
import ThemeToggle from "@/components/ThemeToggle";
import { buttonStyles } from "@/components/ui/Button";

type Props = { whole: string; cents: string; firstName: string; initials: string };

const iconButton = "grid size-10 place-items-center rounded-full bg-on-brand/15 transition hover:bg-on-brand/25";

export default function BalanceHero({ whole, cents, firstName, initials }: Props) {
  const [masked, setMasked] = useState(false);

  return (
    <header className="relative isolate overflow-hidden rounded-b-sheet bg-brand px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-6 text-center text-on-brand">
      <RingPattern className="-z-10 -top-28 -right-32 size-[27rem] text-on-brand/[0.08]" />
      <div className="flex items-center justify-between">
        <form action={logout}>
          <button type="submit" aria-label="Sign out" className={iconButton}>
            <LogOut aria-hidden className="size-5" />
          </button>
        </form>
        <Link
          href="/profile"
          aria-label={`${firstName}, open your profile`}
          className="flex items-center gap-2 rounded-full bg-on-brand/15 py-1 pr-4 pl-1 font-semibold transition hover:bg-on-brand/25"
        >
          {initials && (
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-on-brand/20 text-small">
              {initials}
            </span>
          )}
          {firstName}
        </Link>
        <ThemeToggle className="bg-on-brand/15 hover:bg-on-brand/25" />
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 opacity-90">
        Wallet balance
        <button
          type="button"
          onClick={() => setMasked(!masked)}
          aria-label={masked ? "Show balance" : "Hide balance"}
          aria-pressed={masked}
          className="grid place-items-center rounded-full p-0.5"
        >
          {masked ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      </div>

      <p className="mt-1.5 text-display font-bold tabular-nums">
        <span className="mr-0.5 align-[0.22em] text-[0.6em]">₦</span>
        {masked ? (
          "••••••"
        ) : (
          <>
            {whole}
            <span className="text-[0.55em] opacity-80">.{cents}</span>
          </>
        )}
      </p>

      <div className="mt-6 flex gap-3">
        <Link href="/bills" className={buttonStyles({ variant: "deep", className: "min-h-13 flex-1 font-bold" })}>
          Pay a bill
        </Link>
        <Link
          href="/add-money"
          className={buttonStyles({ variant: "inverse", className: "min-h-13 flex-1 font-bold" })}
        >
          Add money
        </Link>
      </div>
    </header>
  );
}
