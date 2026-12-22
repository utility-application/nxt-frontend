import Link from "next/link";
import { ACTIVITY_FILTERS, type ActivityFilter } from "@/content/services";
import { cn } from "@/lib/utils";

function activityHref(filter: ActivityFilter) {
  return filter === "all" ? "/activity" : `/activity?type=${filter}`;
}

export default function ActivityFilters({ active }: { active: ActivityFilter }) {
  return (
    <nav aria-label="Filter activity" className="-mx-4 mb-4 overflow-x-auto px-4 [scrollbar-width:none]">
      <ul className="flex w-max gap-2">
        {ACTIVITY_FILTERS.map(filter => {
          const selected = filter.id === active;
          return (
            <li key={filter.id}>
              <Link
                href={activityHref(filter.id)}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full border px-4 text-small font-semibold transition",
                  selected
                    ? "border-brand bg-brand text-on-brand"
                    : "border-line bg-surface text-fg hover:border-accent/50",
                )}
              >
                {filter.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
