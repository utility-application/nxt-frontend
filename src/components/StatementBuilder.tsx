"use client";

import { useState, useTransition } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { naira } from "@/lib/format";
import { shareFile } from "@/lib/share-file";
import { loadStatement } from "@/lib/statement-actions";
import { buildStatementPdf, totalsFor } from "@/lib/statement-pdf";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import ActivityList from "@/components/ActivityList";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";

type PeriodId = "this-month" | "last-month" | "three-months" | "custom";
type Range = { from: string; to: string };

const PERIODS: { id: PeriodId; label: string }[] = [
  { id: "this-month", label: "This month" },
  { id: "last-month", label: "Last month" },
  { id: "three-months", label: "Last 3 months" },
  { id: "custom", label: "Custom" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const dayString = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

function shiftMonth(y: number, m: number, by: number) {
  const index = y * 12 + (m - 1) + by;
  return { y: Math.floor(index / 12), m: (index % 12) + 1 };
}

function rangeFor(period: Exclude<PeriodId, "custom">): Range {
  const now = today();
  const [y = 0, m = 1] = now.split("-").map(Number);
  if (period === "this-month") return { from: dayString(y, m, 1), to: now };
  if (period === "three-months") {
    const start = shiftMonth(y, m, -2);
    return { from: dayString(start.y, start.m, 1), to: now };
  }
  const prev = shiftMonth(y, m, -1);
  return { from: dayString(prev.y, prev.m, 1), to: dayString(prev.y, prev.m, lastDay(prev.y, prev.m)) };
}

function prettyDay(day: string) {
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

type Loaded = Range & { items: Transaction[]; truncated: boolean };

export default function StatementBuilder({ name, email }: { name: string; email: string }) {
  const [period, setPeriod] = useState<PeriodId>("this-month");
  const [custom, setCustom] = useState<Range>(() => rangeFor("this-month"));
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [saving, setSaving] = useState(false);

  const range = period === "custom" ? custom : rangeFor(period);
  const periodLabel = `${prettyDay(range.from)} – ${prettyDay(range.to)}`;

  function view() {
    setError(null);
    startLoading(async () => {
      const result = await loadStatement(range.from, range.to);
      if ("error" in result) {
        setLoaded(null);
        setError(result.error);
      } else {
        setLoaded({ ...range, ...result });
      }
    });
  }

  async function download() {
    if (!loaded) return;
    setSaving(true);
    setError(null);
    try {
      const blob = await buildStatementPdf({
        name,
        email,
        periodLabel: `${prettyDay(loaded.from)} – ${prettyDay(loaded.to)}`,
        items: loaded.items,
      });
      const file = new File([blob], `gbam-statement-${loaded.from}-to-${loaded.to}.pdf`, { type: "application/pdf" });
      await shareFile(file, "Gbam account statement");
    } catch {
      setError("We couldn’t create the PDF. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const totals = loaded ? totalsFor(loaded.items) : null;
  const stale = loaded !== null && (loaded.from !== range.from || loaded.to !== range.to);

  return (
    <>
      <Card>
        <h2 className="mb-3 font-semibold">Choose a period</h2>
        <div role="group" aria-label="Statement period" className="flex flex-wrap gap-2">
          {PERIODS.map(option => (
            <button
              key={option.id}
              type="button"
              aria-pressed={period === option.id}
              onClick={() => setPeriod(option.id)}
              className={cn(
                "inline-flex min-h-9 items-center rounded-full border px-4 text-small font-semibold transition",
                period === option.id
                  ? "border-brand bg-brand text-on-brand"
                  : "border-line bg-surface text-fg hover:border-accent/50",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {period === "custom" && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <TextField
              label="From"
              type="date"
              value={custom.from}
              max={custom.to}
              onChange={event => setCustom({ ...custom, from: event.target.value })}
            />
            <TextField
              label="To"
              type="date"
              value={custom.to}
              min={custom.from}
              max={today()}
              onChange={event => setCustom({ ...custom, to: event.target.value })}
            />
          </div>
        )}

        <p className="mt-4 text-small text-muted">{periodLabel}</p>

        <Button block className="mt-4" disabled={loading} onClick={view}>
          {loading ? "Loading…" : "View statement"}
        </Button>
      </Card>

      {error && <Alert className="mt-4">{error}</Alert>}

      {loaded && totals && (
        <section aria-label="Statement" className={cn("mt-4 transition-opacity", stale && "opacity-60")}>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Money in", naira(totals.moneyIn)],
              ["Money out", naira(totals.moneyOut)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-card border border-line bg-surface px-4 py-3">
                <p className="text-small text-muted">{label}</p>
                <p className="mt-0.5 text-lead font-bold break-all tabular-nums">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-small text-muted">
            {totals.count} {totals.count === 1 ? "transaction" : "transactions"}. Totals count successful ones only.
          </p>

          {loaded.truncated && (
            <Alert tone="wait" className="mt-3">
              This period has a lot of activity, so only the most recent transactions are shown. Choose a shorter period
              to see everything.
            </Alert>
          )}

          <Button block variant="secondary" className="mt-4" disabled={saving} onClick={download}>
            {saving ? (
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
            ) : (
              <Download aria-hidden className="size-5" />
            )}
            {saving ? "Preparing PDF…" : "Download PDF"}
          </Button>

          <Card className="mt-4">
            {loaded.items.length ? (
              <ActivityList items={loaded.items} />
            ) : (
              <p className="py-6 text-center text-muted">No transactions in this period.</p>
            )}
          </Card>
        </section>
      )}
    </>
  );
}
