import { SERVICE_TIME_ZONE } from "@/lib/date-time";
export const RENTAL_TIME_STEP_MINUTES = 30;

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

const rentalTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: SERVICE_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function getRentalTimeSlots(): string[] {
  return Array.from(
    {
      length: MINUTES_PER_DAY / RENTAL_TIME_STEP_MINUTES,
    },
    (_, index) => {
      const totalMinutes = index * RENTAL_TIME_STEP_MINUTES;

      const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);

      const minutes = totalMinutes % MINUTES_PER_HOUR;

      return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
      ].join(":");
    },
  );
}

export function isValidRentalTime(date: Date): boolean {
  if (!Number.isFinite(date.getTime())) {
    return false;
  }

  const parts = rentalTimeFormatter.formatToParts(date);

  const minute = Number(parts.find((part) => part.type === "minute")?.value);

  const second = Number(parts.find((part) => part.type === "second")?.value);

  return (
    minute % RENTAL_TIME_STEP_MINUTES === 0 &&
    second === 0 &&
    date.getUTCMilliseconds() === 0
  );
}
