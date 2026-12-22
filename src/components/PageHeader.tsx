import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  back?: { href: string; label: string };
};

export default function PageHeader({ title, description, back }: Props) {
  return (
    <header className="mb-5">
      {back && (
        <Link
          href={back.href}
          className="-ml-1 inline-flex items-center gap-1 rounded-full px-1 text-small font-semibold text-accent"
        >
          <ChevronLeft aria-hidden className="size-4" />
          {back.label}
        </Link>
      )}
      <h1 className={back ? "mt-3 text-title font-bold" : "text-title font-bold"}>{title}</h1>
      {description && <p className="mt-1 text-muted">{description}</p>}
    </header>
  );
}
