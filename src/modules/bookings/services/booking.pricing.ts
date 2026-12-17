import "server-only";

import { getRentalDurationError, RENTAL_DAY_MS } from "../rental-period";
import { BookingError } from "./booking.errors";

export { MAX_RENTAL_DAYS } from "../rental-period";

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
  const error = getRentalDurationError(pickupAt, returnAt);

  if (error !== null) {
    throw new BookingError(error);
  }

  const durationMs = returnAt.getTime() - pickupAt.getTime();

  return Math.ceil(durationMs / RENTAL_DAY_MS);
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
