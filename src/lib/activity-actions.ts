"use server";

import { ACTIVITY_FILTERS, type ActivityFilter } from "@/content/services";
import { authed } from "./data";
import type { Page, Transaction } from "./types";

export type ActivityPage = { items: Transaction[]; hasMore: boolean } | { error: string };

function activityPath(filter: ActivityFilter, page: number) {
  const search = new URLSearchParams({ page: String(page) });
  if (filter !== "all") search.set("type", filter);
  return `/api/v1/transactions/?${search}`;
}

export async function loadActivity(filter: ActivityFilter, page: number): Promise<ActivityPage> {
  const safeFilter = ACTIVITY_FILTERS.some(f => f.id === filter) ? filter : "all";
  if (!Number.isInteger(page) || page < 1) return { error: "Invalid page." };

  const res = await authed<Page<Transaction>>(activityPath(safeFilter, page));
  if (res.status === 404) return { items: [], hasMore: false };
  if (!res.ok) return { error: "We couldn’t load more activity." };
  return { items: res.data.results, hasMore: res.data.next !== null };
}
