import { Suspense } from "react";
import TabBar from "@/components/TabBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-app pb-32 sm:border-x sm:border-line">
      <main id="main">{children}</main>
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
    </div>
  );
}
