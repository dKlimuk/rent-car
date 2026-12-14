import "server-only";

import { BookingError } from "./booking.errors";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_RENTAL_DAYS = 45;
const MAX_DAILY_RATE_MINOR = 2_147_483_647;

type BookingPricingInput = {
  pickupAt: Date;
  returnAt: Date;
  dailyRateMinor: number;
};

type BookingPricingResult = {
  rentalDays: number;
  totalPriceMinor: bigint;
};

export function calculateRentalDays(pickupAt: Date, returnAt: Date): number {
  const pickupMs = pickupAt.getTime();
  const returnMs = returnAt.getTime();

  if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs)) {
    throw new BookingError("INVALID_BOOKING_PERIOD");
  }

  const durationMs = returnMs - pickupMs;

  if (durationMs <= 0) {
    throw new BookingError("INVALID_BOOKING_PERIOD");
  }

  if (durationMs > MAX_RENTAL_DAYS * DAY_MS) {
    throw new BookingError("MAX_RENTAL_DURATION_EXCEEDED");
  }

  return Math.ceil(durationMs / DAY_MS);
}

export function calculateBookingPrice({
  pickupAt,
  returnAt,
  dailyRateMinor,
}: BookingPricingInput): BookingPricingResult {
  const rentalDays = calculateRentalDays(pickupAt, returnAt);

  if (
    !Number.isInteger(dailyRateMinor) ||
    dailyRateMinor <= 0 ||
    dailyRateMinor > MAX_DAILY_RATE_MINOR
  ) {
    throw new Error("Invalid daily rate");
  }

  return {
    rentalDays,
    totalPriceMinor: BigInt(dailyRateMinor) * BigInt(rentalDays),
  };
}
