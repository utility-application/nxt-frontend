const TZ = "Africa/Lagos";

export function splitNaira(kobo: number) {
  const whole = Math.trunc(kobo / 100).toLocaleString("en-NG");
  const cents = String(Math.abs(kobo % 100)).padStart(2, "0");
  return { whole, cents };
}

export function naira(kobo: number) {
  const { whole, cents } = splitNaira(kobo);
  return `₦${whole}.${cents}`;
}

const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);

export function dayLabel(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const key = dayKey(date);
  if (key === dayKey(now)) return "Today";
  if (key === dayKey(new Date(now.getTime() - 86_400_000))) return "Yesterday";
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function timeLabel(iso: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .toLowerCase();
}

export function dateTimeLabel(iso: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .replace(/AM|PM/, m => m.toLowerCase());
}

export function monthYearLabel(iso: string) {
  return new Intl.DateTimeFormat("en-NG", { month: "long", year: "numeric", timeZone: TZ }).format(new Date(iso));
}
