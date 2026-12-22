import { cn } from "@/lib/utils";

type Props = React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" };

export default function Card({ as: Tag = "section", className, ...props }: Props) {
  return <Tag className={cn("rounded-card border border-line bg-surface p-5", className)} {...props} />;
}
