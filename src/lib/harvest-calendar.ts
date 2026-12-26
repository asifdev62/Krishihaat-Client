import type { Batch } from "@/lib/batches";

const MONTH_KEY_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

export type CalendarMonthOption = {
  monthKey: string;
  label: string;
};

const monthLabelFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayLabelFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function getCurrentMonthKey(now: Date = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function parseMonthKey(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  const match = MONTH_KEY_PATTERN.exec(trimmed);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  if (year < 2000 || year > 2100) {
    return null;
  }

  return trimmed;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const parsed = parseMonthKey(monthKey) ?? getCurrentMonthKey();
  const [yearString, monthString] = parsed.split("-");
  const date = new Date(
    Date.UTC(Number(yearString), Number(monthString) - 1 + delta, 1)
  );
  return getCurrentMonthKey(date);
}

export function formatMonthLabel(monthKey: string): string {
  const parsed = parseMonthKey(monthKey);
  if (!parsed) {
    return monthKey;
  }

  const [yearString, monthString] = parsed.split("-");
  return monthLabelFormatter.format(
    new Date(Date.UTC(Number(yearString), Number(monthString) - 1, 1))
  );
}

export function formatCalendarDay(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return dayLabelFormatter.format(date);
}

export function getCalendarDateKey(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "unknown";
  }

  return date.toISOString().slice(0, 10);
}

export type CalendarDayGroup = {
  dateKey: string;
  dateLabel: string;
  batches: Batch[];
};

export function groupCalendarBatchesByDate(
  batches: ReadonlyArray<Batch>
): CalendarDayGroup[] {
  const sorted = [...batches].sort((left, right) => {
    const leftTime = new Date(left.harvestDate).getTime();
    const rightTime = new Date(right.harvestDate).getTime();
    return leftTime - rightTime;
  });

  const groups = new Map<string, CalendarDayGroup>();

  for (const batch of sorted) {
    const dateKey = getCalendarDateKey(batch.harvestDate);
    const existing = groups.get(dateKey);
    if (existing) {
      existing.batches.push(batch);
    } else {
      groups.set(dateKey, {
        dateKey,
        dateLabel: formatCalendarDay(batch.harvestDate),
        batches: [batch],
      });
    }
  }

  return Array.from(groups.values());
}

export type DistrictHarvestSummary = {
  district: string;
  batchCount: number;
  totalAvailableKg: number;
  cropNames: string[];
};

export function summarizeCalendarByDistrict(
  batches: ReadonlyArray<Batch>
): DistrictHarvestSummary[] {
  const byDistrict = new Map<string, DistrictHarvestSummary>();

  for (const batch of batches) {
    const district = batch.district.trim() || "Unknown district";
    const existing = byDistrict.get(district);

    if (existing) {
      existing.batchCount += 1;
      existing.totalAvailableKg += Math.max(0, batch.availableKg);
      if (!existing.cropNames.includes(batch.cropName)) {
        existing.cropNames.push(batch.cropName);
      }
    } else {
      byDistrict.set(district, {
        district,
        batchCount: 1,
        totalAvailableKg: Math.max(0, batch.availableKg),
        cropNames: [batch.cropName],
      });
    }
  }

  return Array.from(byDistrict.values()).sort(
    (left, right) =>
      right.batchCount - left.batchCount ||
      left.district.localeCompare(right.district)
  );
}
