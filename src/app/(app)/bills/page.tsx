import type { Metadata } from "next";
import Link from "next/link";
import { BoltIcon, ChevronIcon, DataIcon, PhoneIcon, TvIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Pay a bill" };

const SERVICES = [
    { href: "/bills/airtime", title: "Airtime", note: "MTN, Airtel, Glo and 9mobile", Icon: PhoneIcon },
    { href: "/bills/data", title: "Data bundles", note: "Pick a plan and see the price first", Icon: DataIcon },
    { href: "/bills/electricity", title: "Electricity", note: "Prepaid and postpaid meters", Icon: BoltIcon },
    { href: "/bills/cable", title: "Cable TV", note: "DStv, GOtv and StarTimes", Icon: TvIcon },
];

export default function BillsPage() {
    return (
        <div className="px-4 pt-[calc(1.5rem+env(safe-area-inset-top))]">
            <h1 className="px-1 text-2xl font-bold tracking-tight">Pay a bill</h1>

            <section className="mt-5 rounded-2xl border border-line bg-surface px-5 py-2">
                {SERVICES.map(({ href, title, note, Icon }) => (
                    <Link
                        key={title}
                        href={href}
                        className="flex items-center gap-3.5 border-t border-line py-3.5 first:border-t-0"
                    >
                        <span className="grid size-[2.375rem] flex-none place-items-center rounded-[0.625rem] bg-soft text-burgundy">
                            <Icon />
                        </span>
                        <span className="flex-1">
                            <span className="block font-semibold">{title}</span>
                            <span className="block text-sm text-muted">{note}</span>
                        </span>
                        <ChevronIcon className="size-5 text-muted" />
                    </Link>
                ))}
            </section>
        </div>
    );
}