"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import type { ActivityFilter } from "@/content/services";
import { loadActivity } from "@/lib/activity-actions";
import type { Transaction } from "@/lib/types";
import ActivityList from "@/components/ActivityList";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

type Props = { filter: ActivityFilter; initial: Transaction[]; initialHasMore: boolean; empty: string };

function merge(current: Transaction[], incoming: Transaction[]) {
  const seen = new Set(current.map(t => t.id));
  return [...current, ...incoming.filter(t => !seen.has(t.id))];
}

export default function ActivityFeed({ filter, initial, initialHasMore, empty }: Props) {
  const [items, setItems] = useState(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(() => {
    if (pending || !hasMore || error) return;
    startTransition(async () => {
      const next = page + 1;
      const result = await loadActivity(filter, next);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setItems(current => merge(current, result.items));
      setPage(next);
      setHasMore(result.hasMore);
    });
  }, [error, filter, hasMore, page, pending]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(entries => entries.some(e => e.isIntersecting) && loadMore(), {
      rootMargin: "400px 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <>
      <Card className="py-2">
        <ActivityList items={items} empty={empty} />
      </Card>

      <div ref={sentinel} aria-live="polite" className="flex min-h-16 items-center justify-center py-4">
        {pending && (
          <p className="inline-flex items-center gap-2 text-small text-muted">
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
            Loading more…
          </p>
        )}
        {!pending && error && (
          <div className="flex items-center gap-3 text-small text-muted">
            <span>{error}</span>
            <Button variant="secondary" className="min-h-9 px-4 text-small" onClick={() => setError(null)}>
              Try again
            </Button>
          </div>
        )}
        {!pending && !error && !hasMore && items.length > 0 && (
          <p className="text-small text-muted">You’ve reached the beginning of your activity.</p>
        )}
      </div>
    </>
  );
}
