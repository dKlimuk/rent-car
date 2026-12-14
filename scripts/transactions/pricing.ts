import assert from "node:assert/strict";
import {
  BookingError,
  type BookingErrorCode,
  mapBookingTransactionError,
} from "@/modules/bookings/services/booking.errors";
import {
  calculateBookingPrice,
  MAX_RENTAL_DAYS,
} from "@/modules/bookings/services/booking.pricing";

const HOUR_MS = 60 * 60 * 1000;
const pickupAt = new Date("2030-01-01T09:00:00Z");
const dailyRateMinor = 15_000;

function isBookingError(code: BookingErrorCode) {
  return (error: unknown) =>
    error instanceof BookingError && error.code === code;
}

function calculate(hours: number, rate = dailyRateMinor) {
  return calculateBookingPrice({
    pickupAt,
    returnAt: new Date(pickupAt.getTime() + hours * HOUR_MS),
    dailyRateMinor: rate,
  });
}

for (const [hours, days] of [
  [0.5, 1],
  [12, 1],
  [22, 1],
  [24, 1],
  [24.5, 2],
  [25, 2],
  [48, 2],
  [72, 3],
  [1080, 45],
]) {
  assert.deepEqual(calculate(hours), {
    rentalDays: days,
    totalPriceMinor: BigInt(dailyRateMinor) * BigInt(days),
  });
  console.log(`PASS: ${hours} hours = ${days} rental days`);
}

assert.equal(MAX_RENTAL_DAYS, 45);
for (const hours of [0, -1, Number.NaN]) {
  assert.throws(
    () => calculate(hours),
    isBookingError("INVALID_BOOKING_PERIOD"),
  );
}
assert.throws(
  () =>
    calculateBookingPrice({
      pickupAt: new Date(Number.NaN),
      returnAt: pickupAt,
      dailyRateMinor,
    }),
  isBookingError("INVALID_BOOKING_PERIOD"),
);
assert.throws(
  () => calculate(1080.5),
  isBookingError("MAX_RENTAL_DURATION_EXCEEDED"),
);
assert.equal(
  calculateBookingPrice({
    pickupAt,
    returnAt: new Date(pickupAt.getTime() + 24 * HOUR_MS + 1),
    dailyRateMinor,
  }).rentalDays,
  2,
);
assert.throws(
  () =>
    calculateBookingPrice({
      pickupAt,
      returnAt: new Date(pickupAt.getTime() + 1080 * HOUR_MS + 1),
      dailyRateMinor,
    }),
  isBookingError("MAX_RENTAL_DURATION_EXCEEDED"),
);
console.log("PASS: Invalid periods and exact duration boundaries");

for (const rate of [
  0,
  -100,
  100.5,
  Number.NaN,
  Number.POSITIVE_INFINITY,
  2_147_483_648,
]) {
  assert.throws(
    () => calculate(1, rate),
    (error: unknown) =>
      error instanceof Error &&
      !(error instanceof BookingError) &&
      error.message === "Invalid daily rate",
  );
}
assert.equal(
  calculate(1080, 2_147_483_647).totalPriceMinor,
  BigInt("96636764115"),
);
console.log("PASS: Invalid rates and bigint calculation");

const pgConflict = Object.assign(new Error("Exclusion violation"), {
  code: "23P01",
  constraint: "bookings_no_confirmed_overlap",
});
const wrapped = new Error("Failed query", { cause: pgConflict });
const mapped = mapBookingTransactionError(wrapped);
assert.ok(isBookingError("BOOKING_CONFLICT")(mapped));
assert.ok(mapped instanceof BookingError);
assert.equal(mapped.cause, wrapped);
for (const [code, constraint] of [
  ["23P01", "other_constraint"],
  ["23514", "bookings_duration_check"],
  ["23503", "bookings_car_id_fk"],
  ["40P01", ""],
  ["40001", ""],
]) {
  const failure = Object.assign(new Error("Technical failure"), {
    code,
    constraint,
  });
  assert.equal(mapBookingTransactionError(failure), failure);
}
const domainError = new BookingError("CAR_NOT_FOUND");
assert.equal(mapBookingTransactionError(domainError), domainError);
const cyclic: { cause?: unknown } = {};
cyclic.cause = cyclic;
assert.equal(mapBookingTransactionError(cyclic), cyclic);
console.log("PASS: Domain errors and PostgreSQL error mapping");
console.log("\nAll pricing and error checks passed.");
