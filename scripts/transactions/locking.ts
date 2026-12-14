import "dotenv/config";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { DbTransaction } from "@/db/types";
import {
  getBookingCarId,
  lockCarById,
  lockBookingById,
} from "@/modules/bookings/data/booking.queries";
import { updateBookingStatus } from "@/modules/bookings/data/booking.mutations";
import { lockExistingBooking } from "@/modules/bookings/services/booking.locking";
import { createBooking } from "@/modules/bookings/services/booking.transactions";
import {
  assertLocalTestEnvironment,
  makeTestCar,
  cleanupTestCars,
  futurePickup,
  bookingInput,
  isBookingError,
} from "./test-support";

const intentionalRollback = new Error("Intentional rollback");

function isLockTimeout(error: unknown): boolean {
  const seen = new Set<object>();
  let current = error;
  while (
    typeof current === "object" &&
    current !== null &&
    !seen.has(current)
  ) {
    seen.add(current);
    if ("code" in current && current.code === "55P03") return true;
    current = "cause" in current ? current.cause : undefined;
  }
  return false;
}

async function withTransaction<T>(
  operation: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  return db.transaction(
    async (tx) => {
      await tx.execute(sql`SET LOCAL lock_timeout = '1000ms'`);
      return operation(tx);
    },
    { isolationLevel: "read committed" },
  );
}

async function main() {
  const carIds: number[] = [];
  try {
    assertLocalTestEnvironment();
    const car = await makeTestCar(carIds);
    const other = await makeTestCar(carIds);
    const target = await createBooking(bookingInput(car.id, futurePickup()));

    await withTransaction(async (txA) => {
      assert.equal(await getBookingCarId(txA, target.id), car.id);
      console.log("PASS: Get booking car ID");
      assert.equal((await lockCarById(txA, car.id))?.id, car.id);
      console.log("PASS: Lock car");
      assert.equal(
        (await lockBookingById(txA, target.id, car.id))?.id,
        target.id,
      );
      console.log("PASS: Lock booking");

      await withTransaction(async (txB) => {
        assert.equal(await getBookingCarId(txB, target.id), car.id);
        console.log("PASS: Regular SELECT is not blocked");
        assert.equal((await lockCarById(txB, other.id))?.id, other.id);
        console.log("PASS: Different car is not blocked");
      });
      await assert.rejects(
        () => withTransaction((tx) => lockCarById(tx, car.id)),
        isLockTimeout,
      );
      console.log("PASS: Same car lock timeout");
      // Deliberately isolate the booking row lock, only in this test.
      await assert.rejects(
        () => withTransaction((tx) => lockBookingById(tx, target.id, car.id)),
        isLockTimeout,
      );
      console.log("PASS: Same booking lock timeout");
    });

    await withTransaction(async (tx) => {
      const locked = await lockExistingBooking(tx, target.id);
      assert.equal(locked.car.id, car.id);
      assert.equal(locked.booking.id, target.id);
    });
    console.log("PASS: Locks released after COMMIT");

    await assert.rejects(
      () =>
        withTransaction(async (tx) => {
          await lockExistingBooking(tx, target.id);
          throw intentionalRollback;
        }),
      (error: unknown) => error === intentionalRollback,
    );
    await withTransaction((tx) => lockExistingBooking(tx, target.id));
    console.log("PASS: Locks released after ROLLBACK");

    await withTransaction(async (txA) => {
      const locked = await lockExistingBooking(txA, target.id);
      assert.equal(locked.booking.carId, locked.car.id);
      console.log("PASS: Existing booking lock protocol");
      await assert.rejects(
        () => withTransaction((tx) => lockCarById(tx, car.id)),
        isLockTimeout,
      );
      await assert.rejects(
        () => withTransaction((tx) => lockBookingById(tx, target.id, car.id)),
        isLockTimeout,
      );
      console.log("PASS: Protocol holds both row locks");
    });

    await assert.rejects(
      () =>
        withTransaction(async (tx) => {
          assert.equal(await getBookingCarId(tx, -1), undefined);
          await lockExistingBooking(tx, -1);
        }),
      isBookingError("BOOKING_NOT_FOUND"),
    );
    console.log("PASS: Nonexistent booking rejected");
    // Transaction B first reads without a lock, then sees A's committed update.
    await withTransaction(async (txB) => {
      assert.equal(await getBookingCarId(txB, target.id), car.id);
      await withTransaction(async (txA) => {
        const locked = await lockExistingBooking(txA, target.id);
        assert.equal(locked.booking.status, "pending");
        await updateBookingStatus(txA, target.id, car.id, "rejected");
      });
      const refreshed = await lockExistingBooking(txB, target.id);
      assert.equal(refreshed.booking.status, "rejected");
    });
    console.log("PASS: Re-read sees committed booking state");
    console.log("\nAll 13 locking checks passed.");
  } finally {
    try {
      await cleanupTestCars(carIds);
    } finally {
      await db.$client.end();
    }
  }
}

main().catch((error: unknown) => {
  console.error("Locking checks failed:", error);
  process.exitCode = 1;
});
