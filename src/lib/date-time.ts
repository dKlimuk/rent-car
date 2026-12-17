import { Temporal } from "@js-temporal/polyfill";

export const SERVICE_TIME_ZONE = "Europe/Minsk";

const LOCAL_DATE_TIME_PATTERN = /^(?!0000)\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function parseServiceDateTime(value: string): Date | null {
  if (value.length !== 16 || !LOCAL_DATE_TIME_PATTERN.test(value)) {
    return null;
  }

  try {
    const localDateTime = Temporal.PlainDateTime.from(value);

    const zonedDateTime = localDateTime.toZonedDateTime(SERVICE_TIME_ZONE, {
      disambiguation: "reject",
    });

    return new Date(zonedDateTime.epochMilliseconds);
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }

    throw error;
  }
}

export function formatServiceDateTime(date: Date): string {
  const instant = Temporal.Instant.fromEpochMilliseconds(date.getTime());

  return instant
    .toZonedDateTimeISO(SERVICE_TIME_ZONE)
    .toPlainDateTime()
    .toString({
      smallestUnit: "minute",
    });
}

export function getServiceDate(date: Date = new Date()): string {
  return formatServiceDateTime(date).slice(0, 10);
}
