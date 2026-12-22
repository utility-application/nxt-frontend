import Link from "next/link";
import { FieldError } from "@/components/ui/Field";

export default function BalanceWarning() {
  return (
    <FieldError>
      That’s more than your balance.{" "}
      <Link href="/add-money" className="font-semibold underline">
        Add money
      </Link>
    </FieldError>
  );
}
