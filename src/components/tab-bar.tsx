"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClockIcon, GridIcon, HomeIcon } from "./icons";

const TABS = [
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/bills", label: "Bills", Icon: GridIcon },
    { href: "/activity", label: "Activity", Icon: ClockIcon },
];

export function TabBar() {
    const pathname = usePathname();

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <nav
                aria-label="Main"
                className="pointer-events-auto mx-auto flex max-w-[26rem] gap-1 rounded-full border border-line bg-surface p-1.5 shadow-[0_8px_28px_rgba(42,26,29,0.16)]"
            >
                {TABS.map(({ href, label, Icon }) => {
                    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-xs font-semibold ${active ? "bg-soft text-burgundy" : "text-muted"
                                }`}
                        >
                            <Icon />
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}