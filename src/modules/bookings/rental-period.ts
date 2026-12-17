import "server-only";

import type { RentalPeriod } from "./rental-period.types";
import { isValidRentalTime } from "./rental-time";

export const RENTAL_DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_RENTAL_DAYS = 45;

type RentalDurationErrorCode =
  "INVALID_BOOKING_PERIOD" | "MAX_RENTAL_DURATION_EXCEEDED";

type RentalTimeErrorCode = "INVALID_BOOKING_PERIOD" | "BOOKING_PERIOD_IN_PAST";

export type RentalPeriodErrorCode =
  RentalDurationErrorCode | RentalTimeErrorCode;

export function getRentalDurationError(
  pickupAt: Date,
  returnAt: Date,
): RentalDurationErrorCode | null {
  const pickupMs = pickupAt.getTime();
  const returnMs = returnAt.getTime();

  if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs)) {
    return "INVALID_BOOKING_PERIOD";
  }

  const durationMs = returnMs - pickupMs;

  if (durationMs <= 0) {
    return "INVALID_BOOKING_PERIOD";
  }

  if (durationMs > MAX_RENTAL_DAYS * RENTAL_DAY_MS) {
    return "MAX_RENTAL_DURATION_EXCEEDED";
  }

  return null;
}

export function getRentalTimeError(
  pickupAt: Date,
  returnAt: Date,
  now: number = Date.now(),
): RentalTimeErrorCode | null {
  if (pickupAt.getTime() < now) {
    return "BOOKING_PERIOD_IN_PAST";
  }

  if (!isValidRentalTime(pickupAt) || !isValidRentalTime(returnAt)) {
    return "INVALID_BOOKING_PERIOD";
  }

  return null;
}

export function getNewRentalPeriodError(
  { pickupAt, returnAt }: RentalPeriod,
  now: number = Date.now(),
): RentalPeriodErrorCode | null {
  return (
    getRentalDurationError(pickupAt, returnAt) ??
    getRentalTimeError(pickupAt, returnAt, now)
  );
}
