import { Suspense } from "react";
import HomeContent from "@/components/HomeContent";
import Skeleton from "@/components/ui/Skeleton";

function HomeSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-72 rounded-t-none rounded-b-sheet bg-brand/90" />
      <Skeleton className="mx-4 mt-4 h-64" />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
