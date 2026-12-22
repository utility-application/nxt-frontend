import { cn } from "@/lib/utils";

type Ring = { r: number; kind: "dots" | "dashes" | "line"; count?: number; width: number };

const RINGS: Ring[] = [
  { r: 16, kind: "dots", count: 8, width: 5 },
  { r: 32, kind: "dashes", count: 14, width: 8 },
  { r: 50, kind: "dots", count: 20, width: 6 },
  { r: 70, kind: "dashes", count: 22, width: 12 },
  { r: 93, kind: "dots", count: 30, width: 7 },
  { r: 118, kind: "dashes", count: 28, width: 15 },
  { r: 143, kind: "dots", count: 40, width: 8 },
  { r: 160, kind: "line", width: 1.5 },
];

function dashArray({ r, kind, count = 1 }: Ring) {
  const step = (2 * Math.PI * r) / count;
  if (kind === "dots") return `0 ${step}`;
  if (kind === "dashes") return `${step * 0.62} ${step * 0.38}`;
  return undefined;
}

export default function RingPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="-164 -164 328 328"
      fill="none"
      stroke="currentColor"
      className={cn("pointer-events-none absolute", className)}
    >
      <circle r={7} fill="currentColor" stroke="none" />
      {RINGS.map(ring => (
        <circle
          key={ring.r}
          r={ring.r}
          strokeWidth={ring.width}
          strokeDasharray={dashArray(ring)}
          strokeLinecap={ring.kind === "dots" ? "round" : "butt"}
        />
      ))}
    </svg>
  );
}
