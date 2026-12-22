import { Suspense } from "react";
import type { Metadata } from "next";
import { ACTIVITY_FILTERS, type ActivityFilter } from "@/content/services";
import { loadActivity } from "@/lib/activity-actions";
import ActivityFeed from "@/components/ActivityFeed";
import ActivityFilters from "@/components/ActivityFilters";
import LoadError from "@/components/LoadError";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Activity" };

type SearchParams = Promise<{ type?: string | string[] }>;

const EMPTY: Record<ActivityFilter, string> = {
  all: "Nothing here yet. When you buy airtime or add money, it shows up here.",
  airtime: "You haven’t bought any airtime yet.",
  data: "You haven’t bought any data yet.",
  electricity: "You haven’t paid for electricity yet.",
  cable: "You haven’t paid for cable TV yet.",
  funding: "You haven’t added money yet.",
};

function parseFilter(value: string | string[] | undefined): ActivityFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  return ACTIVITY_FILTERS.find(filter => filter.id === raw)?.id ?? "all";
}

async function ActivityContent({ searchParams }: { searchParams: SearchParams }) {
  const filter = parseFilter((await searchParams).type);
  const first = await loadActivity(filter, 1);

  return (
    <>
      <ActivityFilters active={filter} />
      {"error" in first ? (
        <LoadError>We couldn’t load your activity. Please try again.</LoadError>
      ) : (
        <ActivityFeed
          key={filter}
          filter={filter}
          initial={first.items}
          initialHasMore={first.hasMore}
          empty={EMPTY[filter]}
        />
      )}
    </>
  );
}

export default function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell>
      <PageHeader title="Activity" description="Every payment and top-up, newest first." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ActivityContent searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
