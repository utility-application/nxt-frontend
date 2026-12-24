"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, House, LayoutGrid, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/bills", label: "Bills", Icon: LayoutGrid },
  { href: "/activity", label: "Activity", Icon: Clock },
  { href: "/profile", label: "Profile", Icon: UserRound },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <nav
        aria-label="Main"
        className="pointer-events-auto mx-auto flex max-w-[26rem] gap-1 rounded-full border border-line bg-surface p-1.5 shadow-float"
      >
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-label font-semibold transition",
                active ? "bg-soft text-accent" : "text-muted hover:text-fg",
              )}
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
