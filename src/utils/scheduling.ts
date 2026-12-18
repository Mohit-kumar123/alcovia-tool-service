import { DateTime } from "luxon";

export function intervalsOverlap(
  firstStart: number,
  firstEnd: number,
  secondStart: number,
  secondEnd: number,
): boolean {
  return firstStart < secondEnd && secondStart < firstEnd;
}

export function isWinterBreak(date: DateTime): boolean {
  return (date.month === 12 && date.day >= 30) || (date.month === 1 && date.day <= 3);
}
