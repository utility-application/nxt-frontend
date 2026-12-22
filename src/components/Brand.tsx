import { Zap } from "lucide-react";
import { site } from "@/content/site";

export default function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <span className="grid size-7 place-items-center rounded-lg bg-brand text-on-brand">
        <Zap aria-hidden strokeWidth={2.4} className="size-4" />
      </span>
      {site.name}
    </div>
  );
}
