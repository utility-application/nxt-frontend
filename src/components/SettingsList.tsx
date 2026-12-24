import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const id = `group-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="mt-7">
      <h2 id={id} className="mb-2.5 px-1 text-label font-semibold tracking-wider text-muted uppercase">
        {title}
      </h2>
      <ul className="divide-y divide-line/60 overflow-hidden rounded-card border border-line bg-surface">{children}</ul>
    </section>
  );
}

type RowProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  tone?: "default" | "danger";
  titleId?: string;
};

function RowBody({ icon: Icon, title, description, tone = "default", titleId }: RowProps) {
  return (
    <>
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full",
          tone === "danger" ? "bg-danger text-surface" : "bg-soft text-accent",
        )}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span id={titleId} className="block font-semibold">
          {title}
        </span>
        {description && <span className="mt-0.5 block text-small break-words text-muted">{description}</span>}
      </span>
    </>
  );
}

const rowClass = "flex w-full items-center gap-4 px-4 py-3.5 text-left";
const actionClass = cn(rowClass, "transition hover:bg-soft/50 focus-visible:bg-soft/50");

export function SettingsLink({ href, ...row }: RowProps & { href: string }) {
  return (
    <li>
      <Link href={href} className={actionClass}>
        <RowBody {...row} />
        <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
      </Link>
    </li>
  );
}

export function SettingsButton({ type = "button", ...row }: RowProps & { type?: "button" | "submit" }) {
  return (
    <li>
      <button type={type} className={actionClass}>
        <RowBody {...row} />
        <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
      </button>
    </li>
  );
}

export function SettingsItem({ children, ...row }: RowProps & { children?: React.ReactNode }) {
  return (
    <li className={rowClass}>
      <RowBody {...row} />
      {children}
    </li>
  );
}
