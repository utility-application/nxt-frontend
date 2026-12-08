import { TabBar } from "@/components/tab-bar";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="mx-auto min-h-dvh max-w-md pb-32 sm:border-x sm:border-line">
            {children}
            <TabBar />
        </div>
    );
}