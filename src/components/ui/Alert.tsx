import { cn } from "@/lib/utils";

const tones = {
  danger: "bg-danger-soft text-danger",
  wait: "bg-wait-soft text-wait",
  ok: "bg-ok-soft text-ok",
};

type Props = { tone?: keyof typeof tones; children: React.ReactNode; className?: string };

export default function Alert({ tone = "danger", children, className }: Props) {
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn("rounded-control px-3.5 py-2.5 text-small font-medium", tones[tone], className)}
    >
      {children}
    </p>
  );
}
