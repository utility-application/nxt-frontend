import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Pay a bill" };

export default function BillsPage() {
    return (
        <ComingSoon title="Pay a bill">
            Airtime, data, electricity and cable TV are coming in the next steps.
        </ComingSoon>
    );
}