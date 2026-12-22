import { cn } from "@/lib/utils";

type Props = { title: string; children?: React.ReactNode; className?: string };

export default function Callout({ title, children, className }: Props) {
  return (
    <div className={cn("rounded-control bg-soft px-4 py-3.5", className)}>
      <p className="text-lead font-bold">{title}</p>
      {children && <p className="text-small text-muted">{children}</p>}
    </div>
  );
}
