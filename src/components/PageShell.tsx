import { cn } from "@/lib/utils";

export default function PageShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]", className)}>{children}</div>;
}
