import "server-only";

export type BookingErrorCode =
  | "CAR_NOT_FOUND"
  | "CAR_INACTIVE"
  | "BOOKING_NOT_FOUND"
  | "BOOKING_CONFLICT"
  | "INVALID_BOOKING_PERIOD"
  | "MAX_RENTAL_DURATION_EXCEEDED"
  | "INVALID_BOOKING_STATUS"
  | "BOOKING_ALREADY_STARTED"
  | "BOOKING_PERIOD_IN_PAST";

const bookingErrorMessages: Record<BookingErrorCode, string> = {
  CAR_NOT_FOUND: "Car not found",
  CAR_INACTIVE: "Car is inactive",
  BOOKING_NOT_FOUND: "Booking not found",
  BOOKING_CONFLICT: "Booking period is unavailable",
  INVALID_BOOKING_PERIOD: "Invalid booking period",
  MAX_RENTAL_DURATION_EXCEEDED: "Maximum rental duration exceeded",
  INVALID_BOOKING_STATUS: "Invalid booking status",
  BOOKING_ALREADY_STARTED: "Booking has already started",
  BOOKING_PERIOD_IN_PAST: "Booking period starts in the past",
};

export class BookingError extends Error {
  readonly code: BookingErrorCode;

  constructor(code: BookingErrorCode, options?: ErrorOptions) {
    super(bookingErrorMessages[code], options);
    this.name = "BookingError";
    this.code = code;
  }
}

// Inspect the original PostgreSQL error, including Drizzle's cause chain.
export function mapBookingTransactionError(error: unknown): unknown {
  if (error instanceof BookingError) return error;

  const visited = new Set<object>();
  let current = error;

  while (typeof current === "object" && current !== null) {
    if (visited.has(current)) break;
    visited.add(current);

    if (
      "code" in current &&
      current.code === "23P01" &&
      "constraint" in current &&
      current.constraint === "bookings_no_confirmed_overlap"
    ) {
      return new BookingError("BOOKING_CONFLICT", { cause: error });
    }

    current = "cause" in current ? current.cause : undefined;
  }

  return error;
}
