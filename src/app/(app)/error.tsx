"use client";

import Button from "@/components/ui/Button";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="px-5 pt-16 text-center">
      <h1 className="text-title font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted">Your money is safe. Please try again.</p>
      <Button onClick={reset} className="mt-5">
        Try again
      </Button>
    </div>
  );
}
