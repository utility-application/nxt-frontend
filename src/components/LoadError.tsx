import { cn } from "@/lib/utils";
import Card from "@/components/ui/Card";

export default function LoadError({ children, className }: { children: string; className?: string }) {
  return (
    <Card as="div" className={cn("text-muted", className)}>
      {children}
    </Card>
  );
}
