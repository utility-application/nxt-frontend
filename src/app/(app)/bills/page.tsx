import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { BILL_SERVICES } from "@/content/services";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import Card from "@/components/ui/Card";

export const metadata: Metadata = { title: "Pay a bill" };

export default function BillsPage() {
  return (
    <PageShell>
      <PageHeader title="Pay a bill" />
      <Card className="py-2">
        {BILL_SERVICES.map(({ href, title, note, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3.5 border-t border-line py-3.5 first:border-t-0"
          >
            <span className="grid size-[2.375rem] flex-none place-items-center rounded-control bg-soft text-accent">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{title}</span>
              <span className="block text-small text-muted">{note}</span>
            </span>
            <ChevronRight aria-hidden className="size-5 text-muted" />
          </Link>
        ))}
      </Card>
    </PageShell>
  );
}
