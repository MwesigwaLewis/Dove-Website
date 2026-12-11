import type { AvailabilityBlock } from "@/types";

/** Local calendar date as YYYY-MM-DD (no timezone shift). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function isDateInRange(key: string, start: string, end: string): boolean {
  return key >= start && key <= end;
}

export function findBlockForDate(
  key: string,
  blocks: AvailabilityBlock[] | undefined
): AvailabilityBlock | undefined {
  if (!blocks?.length) return undefined;
  return blocks.find((block) => isDateInRange(key, block.start, block.end));
}

export function expandBlockedKeys(blocks: AvailabilityBlock[] | undefined): Set<string> {
  const keys = new Set<string>();
  if (!blocks?.length) return keys;

  for (const block of blocks) {
    if (!block.start || !block.end) continue;
    const start = parseDateKey(block.start);
    const end = parseDateKey(block.end);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue;

    const cursor = new Date(start);
    while (cursor <= end) {
      keys.add(toDateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  return keys;
}

export function monthMatrix(year: number, monthIndex: number): (string | null)[] {
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startWeekday = first.getDay(); // 0 Sun
  const cells: (string | null)[] = [];

  for (let i = 0; i < startWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, monthIndex, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

export function formatMonthLabel(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString("en-UG", {
    month: "long",
    year: "numeric",
  });
}

export function createBlockId(): string {
  return `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
