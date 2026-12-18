
import { DateTime } from "luxon";
import { dataRepository } from "../repositories/data.repository";

export function getNow(): DateTime {
  const { now, timezone } = dataRepository.getMeta();

  const dateTime = DateTime.fromISO(now, {
    setZone: true,
  }).setZone(timezone);

  if (!dateTime.isValid) {
    throw new Error("Invalid application clock configuration");
  }

  return dateTime;
}

export function getNowISO(): string {
  const timestamp = getNow().toISO({
    suppressMilliseconds: true,
  });

  if (!timestamp) {
    throw new Error("Unable to generate application timestamp");
  }

  return timestamp;
}
