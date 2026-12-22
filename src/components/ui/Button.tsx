import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "inverse" | "deep";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-strong",
  secondary: "border border-line text-accent hover:bg-soft",
  ghost: "text-accent hover:bg-soft",
  soft: "bg-soft text-accent hover:brightness-95",
  inverse: "bg-on-brand text-brand hover:brightness-95",
  deep: "bg-brand-deep text-on-brand hover:brightness-125",
};

export function buttonStyles({
  variant = "primary",
  block = false,
  className,
}: {
  variant?: ButtonVariant;
  block?: boolean;
  className?: string;
} = {}) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    block && "w-full",
    className,
  );
}

type Props = React.ComponentProps<"button"> & { variant?: ButtonVariant; block?: boolean };

export default function Button({ variant, block, className, type = "button", ...props }: Props) {
  return <button type={type} className={buttonStyles({ variant, block, className })} {...props} />;
}
