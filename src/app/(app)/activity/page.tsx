import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Activity" };

export default function ActivityPage() {
    return (
        <ComingSoon title="Activity">
            Your full history and receipts are coming in a later step.
        </ComingSoon>
    );
}