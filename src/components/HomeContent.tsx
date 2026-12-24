import Link from "next/link";
import { ChevronRight, LockKeyhole } from "lucide-react";
import { authed } from "@/lib/data";
import { splitNaira } from "@/lib/format";
import type { Me, Page, Transaction, Wallet } from "@/lib/types";
import ActivityList from "@/components/ActivityList";
import BalanceHero from "@/components/BalanceHero";
import { buttonStyles } from "@/components/ui/Button";
import Card from "@/components/ui/Card";

function initialsFor(me: Me) {
  return `${me.first_name.charAt(0)}${me.last_name.charAt(0)}`.toUpperCase();
}

export default async function HomeContent() {
  const [wallet, me, txns] = await Promise.all([
    authed<Wallet>("/api/v1/wallet/"),
    authed<Me>("/api/v1/auth/me/"),
    authed<Page<Transaction>>("/api/v1/transactions/"),
  ]);

  if (!wallet.ok) {
    return (
      <div className="px-5 pt-16 text-center">
        <h1 className="text-title font-bold">We couldn’t load your wallet</h1>
        <p className="mt-2 text-muted">Check your connection and try again. Your money is safe.</p>
        <Link href="/" className={buttonStyles({ className: "mt-5" })}>
          Try again
        </Link>
      </div>
    );
  }

  const { whole, cents } = splitNaira(wallet.data.balance);

  return (
    <>
      <BalanceHero
        whole={whole}
        cents={cents}
        firstName={me.ok ? me.data.first_name : "there"}
        initials={me.ok ? initialsFor(me.data) : ""}
      />

      {me.ok && me.data.has_pin === false && (
        <Link
          href="/profile/pin"
          className="mx-4 mt-4 flex items-center gap-3 rounded-card border border-accent/40 bg-soft px-4 py-3.5 transition hover:border-accent"
        >
          <LockKeyhole aria-hidden className="size-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Set your transaction PIN</span>
            <span className="block text-small text-muted">You’ll need it to pay for airtime, data and bills.</span>
          </span>
          <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
        </Link>
      )}

      <Card className="mx-4 mt-4">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lead font-semibold">Recent activity</h2>
          <Link href="/activity" className={buttonStyles({ variant: "soft", className: "min-h-9 px-3.5 text-small" })}>
            View all
          </Link>
        </div>
        {txns.ok ? (
          <ActivityList items={txns.data.results.slice(0, 5)} />
        ) : (
          <p className="py-6 text-center text-muted">We couldn’t load your activity right now.</p>
        )}
      </Card>
    </>
  );
}
