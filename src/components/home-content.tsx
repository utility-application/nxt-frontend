import Link from "next/link";
import { authed } from "@/lib/data";
import { splitNaira } from "@/lib/format";
import type { Me, Page, Transaction, Wallet } from "@/lib/types";
import { ActivityList } from "./activity-list";
import { BalanceHero } from "./balance-hero";

export async function HomeContent() {
    const [wallet, me, txns] = await Promise.all([
        authed<Wallet>("/api/v1/wallet/"),
        authed<Me>("/api/v1/auth/me/"),
        authed<Page<Transaction>>("/api/v1/transactions/"),
    ]);

    if (!wallet.ok) {
        return (
            <div className="px-5 pt-16 text-center">
                <h1 className="text-xl font-bold">We couldn’t load your wallet</h1>
                <p className="mt-2 text-muted">
                    Check your connection and try again. Your money is safe.
                </p>
                <Link
                    href="/"
                    className="mt-5 inline-block rounded-full bg-burgundy px-6 py-3 font-semibold text-cream"
                >
                    Try again
                </Link>
            </div>
        );
    }

    const { whole, cents } = splitNaira(wallet.data.balance);
    const first = me.ok ? me.data.first_name : "there";
    const initials = me.ok
        ? `${me.data.first_name[0] ?? ""}${me.data.last_name[0] ?? ""}`.toUpperCase()
        : "";
    const items = txns.ok ? txns.data.results.slice(0, 5) : [];

    return (
        <>
            <BalanceHero whole={whole} cents={cents} firstName={first} initials={initials} />

            <section className="mx-4 mt-4 rounded-2xl border border-line bg-surface p-5">
                <div className="mb-1 flex items-center justify-between">
                    <h2 className="text-[1.0625rem] font-semibold">Recent activity</h2>
                    <Link
                        href="/activity"
                        className="rounded-full bg-soft px-3.5 py-1.5 text-sm font-semibold"
                    >
                        View all
                    </Link>
                </div>
                {txns.ok ? (
                    <ActivityList items={items} />
                ) : (
                    <p className="py-6 text-center text-muted">
                        We couldn’t load your activity right now.
                    </p>
                )}
            </section>
        </>
    );
}