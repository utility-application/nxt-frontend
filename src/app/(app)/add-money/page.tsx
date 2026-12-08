import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Add money" };

export default function AddMoneyPage() {
    return (
        <ComingSoon title="Add money">
            Funding your wallet is coming in a later step.
        </ComingSoon>
    );
}