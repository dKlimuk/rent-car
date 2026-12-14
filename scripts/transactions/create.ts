import "dotenv/config";
import assert from "node:assert/strict";
import { db } from "@/db";
import {
  insertBooking,
  updateBookingStatus,
} from "@/modules/bookings/data/booking.mutations";
import { hasBookingConflict } from "@/modules/bookings/data/availability.queries";
import { lockCarById } from "@/modules/bookings/data/booking.queries";
import { lockExistingBooking } from "@/modules/bookings/services/booking.locking";
import { mapBookingTransactionError } from "@/modules/bookings/services/booking.errors";
import { calculateBookingPrice } from "@/modules/bookings/services/booking.pricing";
import {
  createBooking,
  confirmBooking,
  rescheduleBooking,
  cancelBooking,
  rejectBooking,
} from "@/modules/bookings/services/booking.transactions";
import {
  addHours,
  assertLocalTestEnvironment,
  bookingInput,
  cleanupTestCars,
  futurePickup,
  isBookingError,
  makeTestCar,
  readBooking,
  updateTestCar,
} from "./test-support";

async function main() {
  const carIds: number[] = [];
  try {
    assertLocalTestEnvironment();
    const car = await makeTestCar(carIds);
    const other = await makeTestCar(carIds);
    const inactive = await makeTestCar(carIds, false);
    const start = futurePickup();
    const input = bookingInput(car.id, start, 25);

    const first = await createBooking(input);
    assert.equal(first.status, "pending");
    assert.equal(first.rentalDays, 2);
    assert.equal(first.dailyRateMinor, car.dailyRateMinor);
    assert.equal(first.totalPriceMinor, BigInt(car.dailyRateMinor) * BigInt(2));
    assert.equal((await readBooking(first.id)).status, "pending");
    const second = await createBooking(input);
    assert.notEqual(first.id, second.id);
    assert.equal(second.status, "pending");
    console.log(
      "PASS: Create, commit, authoritative price, overlapping pending",
    );

    await assert.rejects(
      () => createBooking({ ...input, carId: -1 }),
      isBookingError("CAR_NOT_FOUND"),
    );
    await assert.rejects(
      () => createBooking({ ...input, carId: inactive.id }),
      isBookingError("CAR_INACTIVE"),
    );
    await assert.rejects(
      () => createBooking({ ...input, returnAt: start }),
      isBookingError("INVALID_BOOKING_PERIOD"),
    );
    await assert.rejects(
      () => createBooking({ ...input, pickupAt: addHours(start, 0.25) }),
      isBookingError("INVALID_BOOKING_PERIOD"),
    );
    await assert.rejects(
      () => createBooking({ ...input, returnAt: addHours(start, 1080.5) }),
      isBookingError("MAX_RENTAL_DURATION_EXCEEDED"),
    );
    const past = addHours(start, -240);
    await assert.rejects(
      () => createBooking(bookingInput(car.id, past)),
      isBookingError("BOOKING_PERIOD_IN_PAST"),
    );
    console.log("PASS: Creation validation");

    await updateTestCar(car.id, { dailyRateMinor: 20_000 });
    const confirmed = await confirmBooking(first.id);
    assert.equal(confirmed.status, "confirmed");
    assert.equal(confirmed.totalPriceMinor, first.totalPriceMinor);
    assert.equal(confirmed.dailyRateMinor, first.dailyRateMinor);
    await assert.rejects(
      () => confirmBooking(first.id),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    await assert.rejects(
      () => confirmBooking(second.id),
      isBookingError("BOOKING_CONFLICT"),
    );
    assert.equal((await readBooking(second.id)).status, "pending");
    await assert.rejects(
      () => createBooking(input),
      isBookingError("BOOKING_CONFLICT"),
    );
    console.log(
      "PASS: Confirm, price snapshot, conflicting pending remains pending",
    );

    // Confirmed booking exclusion: deliberately bypass the availability check.
    await assert.rejects(async () => {
      try {
        await db.transaction(
          async (tx) => {
            const locked = await lockExistingBooking(tx, second.id);
            await updateBookingStatus(
              tx,
              locked.booking.id,
              locked.car.id,
              "confirmed",
            );
          },
          { isolationLevel: "read committed" },
        );
      } catch (error: unknown) {
        throw mapBookingTransactionError(error);
      }
    }, isBookingError("BOOKING_CONFLICT"));
    assert.equal((await readBooking(second.id)).status, "pending");
    console.log(
      "PASS: Real PostgreSQL exclusion conflict mapped after rollback",
    );

    await assert.rejects(
      () => createBooking(bookingInput(car.id, addHours(first.returnAt, 0.5))),
      isBookingError("BOOKING_CONFLICT"),
    );
    const boundary = await createBooking(
      bookingInput(car.id, addHours(first.returnAt, 1)),
    );
    assert.equal(boundary.dailyRateMinor, 20_000);
    const independent = await createBooking(bookingInput(other.id, start));
    assert.equal((await confirmBooking(independent.id)).status, "confirmed");
    console.log("PASS: Buffer 30/60 minutes and cross-car independence");

    // Pending can be moved to a free period and keeps its price snapshot.
    const pendingStart = addHours(start, 120);
    const movedPending = await rescheduleBooking(second.id, {
      pickupAt: pendingStart,
      returnAt: addHours(pendingStart, 49),
    });
    assert.equal(movedPending.status, "pending");
    assert.equal(movedPending.dailyRateMinor, first.dailyRateMinor);
    assert.equal(
      movedPending.totalPriceMinor,
      BigInt(first.dailyRateMinor) * BigInt(3),
    );
    const pendingBefore = await readBooking(second.id);
    await assert.rejects(
      () =>
        rescheduleBooking(second.id, {
          pickupAt: start,
          returnAt: input.returnAt,
        }),
      isBookingError("BOOKING_CONFLICT"),
    );
    await assert.rejects(
      () =>
        rescheduleBooking(second.id, {
          pickupAt: pendingStart,
          returnAt: addHours(pendingStart, 1080.5),
        }),
      isBookingError("MAX_RENTAL_DURATION_EXCEEDED"),
    );
    await assert.rejects(
      () =>
        rescheduleBooking(second.id, {
          pickupAt: pendingStart,
          returnAt: pendingStart,
        }),
      isBookingError("INVALID_BOOKING_PERIOD"),
    );
    await assert.rejects(
      () =>
        rescheduleBooking(second.id, {
          pickupAt: past,
          returnAt: addHours(past, 24),
        }),
      isBookingError("BOOKING_PERIOD_IN_PAST"),
    );
    assert.deepEqual(await readBooking(second.id), pendingBefore);

    // Extend a confirmed booking across its own old period, then test rollback.
    const extended = await rescheduleBooking(first.id, {
      pickupAt: start,
      returnAt: addHours(start, 49),
    });
    assert.equal(extended.status, "confirmed");
    assert.equal(
      extended.totalPriceMinor,
      BigInt(first.dailyRateMinor) * BigInt(3),
    );
    await confirmBooking(second.id);
    const before = await readBooking(first.id);
    await assert.rejects(
      () =>
        rescheduleBooking(first.id, {
          pickupAt: pendingStart,
          returnAt: addHours(pendingStart, 24),
        }),
      isBookingError("BOOKING_CONFLICT"),
    );
    assert.deepEqual(await readBooking(first.id), before);
    console.log(
      "PASS: Pending/confirmed reschedule, self-exclusion, snapshot and rollback",
    );

    await assert.rejects(
      () => rejectBooking(first.id),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    assert.equal((await cancelBooking(first.id)).status, "cancelled");
    assert.equal(
      await hasBookingConflict(db, {
        carId: car.id,
        pickupAt: start,
        returnAt: extended.returnAt,
      }),
      false,
    );
    await assert.rejects(
      () => cancelBooking(first.id),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    await assert.rejects(
      () => rescheduleBooking(first.id, input),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    const rejected = await rejectBooking(boundary.id);
    assert.equal(rejected.status, "rejected");
    await assert.rejects(
      () => confirmBooking(boundary.id),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    await assert.rejects(
      () => cancelBooking(boundary.id),
      isBookingError("INVALID_BOOKING_STATUS"),
    );
    const toCancel = await createBooking(bookingInput(car.id, start));
    assert.equal((await cancelBooking(toCancel.id)).status, "cancelled");
    console.log(
      "PASS: Cancel, reject, terminal states and released availability",
    );

    // Proposed conservative policy: inactive car cannot confirm/reschedule;
    // rejection/cancellation still allow cleanup of outstanding requests.
    const inactivePending = await createBooking(
      bookingInput(other.id, addHours(start, 96)),
    );
    const inactiveToCancel = await createBooking(
      bookingInput(other.id, addHours(start, 96)),
    );
    await updateTestCar(other.id, { isActive: false });
    await assert.rejects(
      () => confirmBooking(inactivePending.id),
      isBookingError("CAR_INACTIVE"),
    );
    await assert.rejects(
      () =>
        rescheduleBooking(inactivePending.id, {
          pickupAt: addHours(start, 97),
          returnAt: addHours(start, 121),
        }),
      isBookingError("CAR_INACTIVE"),
    );
    assert.equal((await rejectBooking(inactivePending.id)).status, "rejected");
    assert.equal(
      (await cancelBooking(inactiveToCancel.id)).status,
      "cancelled",
    );
    console.log("PASS: Proposed inactive-car policy");

    // Insert controlled past fixtures directly; createBooking rightly rejects them.
    const historical = await db.transaction(async (tx) => {
      const lockedCar = await lockCarById(tx, car.id);
      assert.ok(lockedCar);
      const historicalInput = bookingInput(car.id, past);
      const pricing = calculateBookingPrice({
        ...historicalInput,
        dailyRateMinor: lockedCar.dailyRateMinor,
      });
      const historicalPending = await insertBooking(tx, {
        ...historicalInput,
        dailyRateMinor: lockedCar.dailyRateMinor,
        ...pricing,
      });
      const historicalToReject = await insertBooking(tx, {
        ...historicalInput,
        dailyRateMinor: lockedCar.dailyRateMinor,
        ...pricing,
      });
      const historicalConfirmed = await insertBooking(tx, {
        ...historicalInput,
        dailyRateMinor: lockedCar.dailyRateMinor,
        ...pricing,
      });
      await updateBookingStatus(
        tx,
        historicalConfirmed.id,
        car.id,
        "confirmed",
      );
      return { historicalPending, historicalToReject, historicalConfirmed };
    });
    await assert.rejects(
      () => confirmBooking(historical.historicalPending.id),
      isBookingError("BOOKING_ALREADY_STARTED"),
    );
    await assert.rejects(
      () =>
        rescheduleBooking(historical.historicalPending.id, {
          pickupAt: start,
          returnAt: addHours(start, 24),
        }),
      isBookingError("BOOKING_ALREADY_STARTED"),
    );
    await assert.rejects(
      () => cancelBooking(historical.historicalConfirmed.id),
      isBookingError("BOOKING_ALREADY_STARTED"),
    );
    assert.equal(
      (await cancelBooking(historical.historicalPending.id)).status,
      "cancelled",
    );
    assert.equal(
      (await rejectBooking(historical.historicalToReject.id)).status,
      "rejected",
    );
    console.log("PASS: Proposed past-booking policy");

    const raceInput = bookingInput(car.id, addHours(start, 240));
    // Both concurrent creation operations may succeed on a free period.
    const [createdA, createdB] = await Promise.allSettled([
      createBooking(raceInput),
      createBooking(raceInput),
    ]);
    if (createdA.status === "rejected") throw createdA.reason;
    if (createdB.status === "rejected") throw createdB.reason;
    const raceA = createdA.value;
    const raceB = createdB.value;
    assert.equal(raceA.status, "pending");
    assert.equal(raceB.status, "pending");
    const outcomes = await Promise.allSettled([
      confirmBooking(raceA.id),
      confirmBooking(raceB.id),
    ]);
    assert.equal(
      outcomes.filter((result) => result.status === "fulfilled").length,
      1,
    );
    const failed = outcomes.find((result) => result.status === "rejected");
    assert.ok(failed && failed.status === "rejected");
    assert.ok(isBookingError("BOOKING_CONFLICT")(failed.reason));
    const states = [
      (await readBooking(raceA.id)).status,
      (await readBooking(raceB.id)).status,
    ].sort();
    assert.deepEqual(states, ["confirmed", "pending"]);
    console.log("PASS: Concurrent creates and confirmations");
    console.log("\nAll booking transaction checks passed.");
  } finally {
    try {
      await cleanupTestCars(carIds);
    } finally {
      await db.$client.end();
    }
  }
}

main().catch((error: unknown) => {
  console.error("Booking transaction checks failed:", error);
  process.exitCode = 1;
});
