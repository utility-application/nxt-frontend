import type { LucideIcon } from "lucide-react";
import { naira } from "@/lib/format";
import RingPattern from "@/components/RingPattern";

type Props = { Icon: LucideIcon; headline: string; amount: number; children: React.ReactNode };

export default function StatusHero({ Icon, headline, amount, children }: Props) {
  return (
    <header className="relative isolate overflow-hidden rounded-b-sheet bg-brand px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-8 text-center text-on-brand">
      <RingPattern className="-z-10 -top-36 left-1/2 size-[28rem] -translate-x-1/2 text-on-brand/[0.08]" />
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-on-brand/15">
        <Icon aria-hidden className="size-8" />
      </div>
      <h1 className="mt-4 text-title font-bold">{headline}</h1>
      <p className="mt-4 text-display font-bold tabular-nums">{naira(amount)}</p>
      <p className="mx-auto mt-3 max-w-xs text-small opacity-90">{children}</p>
    </header>
  );
}
