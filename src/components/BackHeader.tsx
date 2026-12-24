import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function BackHeader({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center">
      <Link
        href={href}
        aria-label={label}
        className="grid size-10 place-items-center rounded-full transition hover:bg-soft"
      >
        <ChevronLeft aria-hidden className="size-6" />
      </Link>
      <h1 className="text-center text-lead font-bold">{title}</h1>
    </div>
  );
}
