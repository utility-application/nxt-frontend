"use server";

import { authed } from "./data";
import type { Page, Transaction } from "./types";

export type StatementResult = { items: Transaction[]; truncated: boolean } | { error: string };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PAGES = 50;
const MAX_DAYS = 366;

export async function loadStatement(from: string, to: string): Promise<StatementResult> {
  if (!DAY.test(from) || !DAY.test(to)) return { error: "Choose a start and end date." };

  const start = Date.parse(`${from}T00:00:00+01:00`);
  const end = Date.parse(`${to}T23:59:59.999+01:00`);
  if (Number.isNaN(start) || Number.isNaN(end)) return { error: "Those dates don’t look right." };
  if (start > end) return { error: "The start date must be before the end date." };
  if (end - start > MAX_DAYS * 86_400_000) return { error: "Choose a period of one year or less." };

  const items: Transaction[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await authed<Page<Transaction>>(`/api/v1/transactions/?page=${page}`);
    if (res.status === 404) return { items, truncated: false };
    if (!res.ok) return { error: "We couldn’t load your transactions. Please try again." };

    for (const t of res.data.results) {
      const at = Date.parse(t.created_at);
      if (at >= start && at <= end) items.push(t);
    }

    const last = res.data.results.at(-1);
    if (!res.data.next || !last || Date.parse(last.created_at) < start) return { items, truncated: false };
  }
  return { items, truncated: true };
}
