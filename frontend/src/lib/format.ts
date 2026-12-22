// How money, dates and follow-ups are written (UI-4). Money always shows its currency.

const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** $12,500: for tables, cards and forms. */
export function money(cents: number): string {
  return whole.format(Math.round(cents / 100));
}

/** $1.2M, $371K, $950: for headline figures and chart axes. */
export function shortMoney(cents: number): string {
  const dollars = cents / 100;
  const abs = Math.abs(dollars);
  if (abs >= 1_000_000) return `$${trim((dollars / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `$${trim((dollars / 1_000).toFixed(abs >= 100_000 ? 0 : 1))}K`;
  return `$${Math.round(dollars)}`;
}

function trim(text: string): string {
  return text.endsWith(".0") ? text.slice(0, -2) : text;
}

function parseDay(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Dec 30, or Dec 30, 2027 when it isn't this year. */
export function shortDate(iso: string, today: string = todayIso()): string {
  const date = parseDay(iso);
  const sameYear = date.getFullYear() === parseDay(today).getFullYear();
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
}

export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseDay(toIso).getTime() - parseDay(fromIso).getTime()) / 86_400_000);
}

/** "3 days overdue", "Due today", "Due tomorrow", "Due Tue, Dec 22". */
export function followUpLabel(dueIso: string, today: string = todayIso()): string {
  const days = daysBetween(today, dueIso);
  if (days < 0) return `${-days} day${days === -1 ? "" : "s"} overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  const date = parseDay(dueIso);
  return `Due ${date.toLocaleDateString("en-US", { weekday: "short" })}, ${shortDate(dueIso, today)}`;
}

/** "2 hours ago", "Yesterday", "Dec 4". */
export function relativeTime(isoUtc: string, now: Date = new Date()): string {
  const then = new Date(isoUtc);
  const minutes = Math.round((now.getTime() - then.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24 && then.getDate() === now.getDate()) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (then.toDateString() === yesterday.toDateString()) return "Yesterday";
  const sameYear = then.getFullYear() === now.getFullYear();
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
}

export function monthLabel(yyyyMm: string): string {
  const [y, m] = yyyyMm.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short" });
}

/** Turn "12,500" or "$12500.50" into cents, or null if it isn't a number. */
export function parseMoney(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
