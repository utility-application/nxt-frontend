import { useId } from "react";
import { cn } from "@/lib/utils";

export const controlStyles =
  "min-h-12 w-full rounded-control border bg-canvas px-3.5 text-body text-fg outline-none transition placeholder:text-muted/70 focus-visible:ring-2 focus-visible:ring-accent/30";

function borderFor(error?: string | null) {
  return error ? "border-danger" : "border-line focus-visible:border-accent";
}

type FieldShellProps = {
  label: string;
  aside?: React.ReactNode;
  error?: string | null;
  errorId: string;
  className?: string;
  children: React.ReactNode;
};

function FieldShell({ label, aside, error, errorId, className, children }: FieldShellProps) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 flex justify-between gap-3 text-small font-medium">
        {label}
        {aside && <span className="font-normal text-muted">{aside}</span>}
      </span>
      {children}
      {error && (
        <span id={errorId} className="mt-1 block text-small text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

type TextFieldProps = Omit<React.ComponentProps<"input">, "prefix"> & {
  label: string;
  aside?: React.ReactNode;
  error?: string | null;
  prefix?: string;
  end?: React.ReactNode;
  containerClassName?: string;
};

export function TextField({
  label,
  aside,
  error,
  prefix,
  end,
  containerClassName,
  className,
  ...props
}: TextFieldProps) {
  const errorId = useId();
  return (
    <FieldShell label={label} aside={aside} error={error} errorId={errorId} className={containerClassName}>
      <span className="relative block">
        {prefix && (
          <span aria-hidden className="absolute inset-y-0 left-3.5 grid place-items-center text-muted">
            {prefix}
          </span>
        )}
        <input
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(controlStyles, borderFor(error), prefix && "pl-8", end && "pr-16", className)}
          {...props}
        />
        {end && <span className="absolute inset-y-0 right-3 flex items-center">{end}</span>}
      </span>
    </FieldShell>
  );
}

type SelectFieldProps = React.ComponentProps<"select"> & {
  label: string;
  error?: string | null;
  containerClassName?: string;
};

export function SelectField({ label, error, containerClassName, className, children, ...props }: SelectFieldProps) {
  const errorId = useId();
  return (
    <FieldShell label={label} error={error} errorId={errorId} className={containerClassName}>
      <select
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(controlStyles, borderFor(error), className)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export function FieldError({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-small text-danger">{children}</p>;
}
