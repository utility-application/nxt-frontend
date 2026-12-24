import Link from "next/link";
import Brand from "@/components/Brand";
import { buttonStyles } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-app flex-col items-center justify-center px-6 text-center">
      <Brand size="md" />
      <h1 className="mt-8 text-title font-bold">We couldn’t find that page</h1>
      <p className="mt-2 text-muted">The link may be wrong, or the page may have moved.</p>
      <Link href="/" className={buttonStyles({ className: "mt-6" })}>
        Back to your wallet
      </Link>
    </main>
  );
}
