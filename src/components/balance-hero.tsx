"use client";

import Link from "next/link";
import { useState } from "react";
import { logout } from "@/lib/auth-actions";
import { EyeIcon, EyeOffIcon, LogoutIcon } from "./icons";

export function BalanceHero({
    whole,
    cents,
    firstName,
    initials,
}: {
    whole: string;
    cents: string;
    firstName: string;
    initials: string;
}) {
    const [masked, setMasked] = useState(false);

    return (
        <header className="rounded-b-[2rem] bg-burgundy px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-center text-cream">
            <div className="flex items-center justify-between">
                <form action={logout}>
                    <button
                        aria-label="Sign out"
                        className="grid size-10 place-items-center rounded-full bg-cream/15 hover:bg-cream/25"
                    >
                        <LogoutIcon />
                    </button>
                </form>
                <p className="rounded-full bg-cream/15 px-5 py-2 font-semibold">{firstName}</p>
                <div
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-full bg-cream/15 text-sm font-semibold"
                >
                    {initials}
                </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 opacity-90">
                Wallet balance
                <button
                    type="button"
                    onClick={() => setMasked(!masked)}
                    aria-label={masked ? "Show balance" : "Hide balance"}
                    aria-pressed={masked}
                    className="grid place-items-center p-0.5"
                >
                    {masked ? <EyeOffIcon /> : <EyeIcon />}
                </button>
            </div>

            <p className="mt-1.5 text-5xl font-bold leading-tight tracking-tight tabular-nums">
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
                <Link
                    href="/bills"
                    className="flex min-h-13 flex-1 items-center justify-center rounded-full bg-[#1f0a0e] font-bold text-cream"
                >
                    Pay a bill
                </Link>
                <Link
                    href="/add-money"
                    className="flex min-h-13 flex-1 items-center justify-center rounded-full bg-cream font-bold text-burgundy"
                >
                    Add money
                </Link>
            </div>
        </header>
    );
}