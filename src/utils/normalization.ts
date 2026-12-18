
import { DateTime } from "luxon";

export function normalizeId(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeName(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeDate(value: string): string {
  const input = value.trim();

  const date = /^\d{4}-\d{2}-\d{2}$/.test(input)
    ? DateTime.fromISO(input, { zone: "UTC" })
    : DateTime.fromFormat(input, "dd/MM/yyyy", { zone: "UTC" });

  const normalized = date.toISODate();

  if (!normalized) {
    throw new Error(`Invalid dataset date: ${value}`);
  }

  return normalized;
}
