import Image from "next/image";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: { className: "h-6", width: 54 },
  md: { className: "h-8", width: 72 },
  lg: { className: "h-10", width: 90 },
  xl: { className: "h-11", width: 100 },
} as const;

const LOGO = { width: 860, height: 386 };

type Size = keyof typeof SIZES;

type Props = {
  size?: Size;
  tone?: "auto" | "light";
  className?: string;
};

function Logo({ src, size, className }: { src: string; size: Size; className?: string }) {
  return (
    <Image
      src={src}
      alt={site.name}
      sizes={`${SIZES[size].width}px`}
      loading="eager"
      className={cn(SIZES[size].className, "w-auto select-none", className)}
      {...LOGO}
    />
  );
}

export default function Brand({ size = "md", tone = "auto", className }: Props) {
  return (
    <span className={cn("inline-flex", className)}>
      {tone === "light" ? (
        <Logo src="/brand/logo-on-dark.png" size={size} />
      ) : (
        <>
          <Logo src="/brand/logo-on-light.png" size={size} className="dark:hidden" />
          <Logo src="/brand/logo-on-dark.png" size={size} className="hidden dark:block" />
        </>
      )}
    </span>
  );
}
