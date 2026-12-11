import "dotenv/config";

import assert from "node:assert/strict";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { cars, bookings } from "@/db/schema";

import {
  lockCarById,
  lockBookingById,
} from "@/modules/bookings/data/booking.queries";

import { hasBookingConflict } from "@/modules/bookings/data/availability.queries";

import {
  insertBooking,
  updateBookingStatus,
  updateBookingPeriod,
} from "@/modules/bookings/data/booking.mutations";

const HOUR_MS = 60 * 60 * 1000;

const intentionalRollback = new Error("Intentional test rollback");

function assertLocalEnvironment() {
  assert.notEqual(process.env.NODE_ENV, "production");

  const databaseUrl = process.env.DATABASE_URL;

  assert.ok(databaseUrl, "DATABASE_URL is missing");

  const url = new URL(databaseUrl);

  assert.ok(
    (url.protocol === "postgresql:" || url.protocol === "postgres:") &&
      url.hostname === "127.0.0.1" &&
      (url.port || "5432") === (process.env.POSTGRES_PORT || "5432") &&
      url.pathname === "/car_rental" &&
      url.username === "car_rental" &&
      !url.search &&
      !url.hash,
    "Tests require the local development database",
  );
}

async function main() {
  let testBookingId: number | undefined;

  try {
    assertLocalEnvironment();

    const [target] = await db
      .select({
        id: cars.id,
      })
      .from(cars)
      .where(eq(cars.slug, "toyota-camry-2023-01"))
      .limit(1);

    assert.ok(target, "Test car not found");

    const pickupAt = new Date();

    pickupAt.setUTCDate(pickupAt.getUTCDate() + 90);
    pickupAt.setUTCHours(9, 0, 0, 0);

    const returnAt = new Date(pickupAt.getTime() + 24 * HOUR_MS);

    await assert.rejects(
      () =>
        db.transaction(
          async (tx) => {
            const car = await lockCarById(tx, target.id);

            assert.ok(car);
            assert.equal(car.isActive, true);

            const initialConflict = await hasBookingConflict(tx, {
              carId: car.id,
              pickupAt,
              returnAt,
            });

            assert.equal(initialConflict, false);

            // 1. Insert pending booking
            const created = await insertBooking(tx, {
              carId: car.id,
              customerName: "Transaction Test",
              customerPhone: "0000000000",
              customerEmail: "test@example.invalid",
              customerComment: "Temporary mutation test",
              pickupAt,
              returnAt,
              dailyRateMinor: car.dailyRateMinor,
              rentalDays: 1,
              totalPriceMinor: BigInt(car.dailyRateMinor),
            });

            testBookingId = created.id;

            assert.equal(created.status, "pending");
            assert.equal(created.carId, car.id);
            assert.equal(created.rentalDays, 1);

            console.log("PASS: Insert pending booking");

            // Read and lock the booking
            const booking = await lockBookingById(tx, created.id, car.id);

            assert.ok(booking);

            // 2. Confirm booking
            assert.equal(
              await hasBookingConflict(tx, {
                carId: car.id,
                pickupAt,
                returnAt,
                excludeBookingId: booking.id,
              }),
              false,
            );

            const confirmed = await updateBookingStatus(
              tx,
              created.id,
              car.id,
              "confirmed",
            );

            assert.equal(confirmed.status, "confirmed");

            console.log("PASS: Confirm booking");

            // 3. Change booking duration to 25 hours
            const newReturnAt = new Date(pickupAt.getTime() + 25 * HOUR_MS);

            const newRentalDays = 2;

            const newTotalPriceMinor =
              BigInt(booking.dailyRateMinor) * BigInt(newRentalDays);

            assert.equal(
              await hasBookingConflict(tx, {
                carId: car.id,
                pickupAt,
                returnAt: newReturnAt,
                excludeBookingId: booking.id,
              }),
              false,
            );

            const rescheduled = await updateBookingPeriod(
              tx,
              created.id,
              car.id,
              {
                pickupAt,
                returnAt: newReturnAt,
                rentalDays: newRentalDays,
                totalPriceMinor: newTotalPriceMinor,
              },
            );

            assert.equal(rescheduled.rentalDays, 2);

            assert.equal(rescheduled.returnAt.getTime(), newReturnAt.getTime());

            assert.equal(rescheduled.totalPriceMinor, newTotalPriceMinor);

            console.log("PASS: Reschedule booking");

            // 4. Verify status and price snapshot
            assert.equal(rescheduled.status, "confirmed");

            assert.equal(rescheduled.dailyRateMinor, created.dailyRateMinor);

            console.log("PASS: Status and price snapshot preserved");

            // 5. Cancel booking
            const cancelled = await updateBookingStatus(
              tx,
              created.id,
              car.id,
              "cancelled",
            );

            assert.equal(cancelled.status, "cancelled");

            console.log("PASS: Cancel booking");

            // 6. Verify released availability
            const conflict = await hasBookingConflict(tx, {
              carId: car.id,
              pickupAt,
              returnAt: newReturnAt,
            });

            assert.equal(conflict, false);

            console.log("PASS: Cancelled booking does not block");

            // Never commit test data
            throw intentionalRollback;
          },
          {
            isolationLevel: "read committed",
          },
        ),
      (error: unknown) => error === intentionalRollback,
    );

    // 7. Verify rollback
    assert.ok(testBookingId !== undefined);

    const [remainingBooking] = await db
      .select({
        id: bookings.id,
      })
      .from(bookings)
      .where(eq(bookings.id, testBookingId))
      .limit(1);

    assert.equal(remainingBooking, undefined);

    console.log("PASS: Test booking rolled back");

    console.log("\nAll 7 mutation checks passed.");
  } finally {
    await db.$client.end();

    console.log("Database connection closed");
  }
}

main().catch((error: unknown) => {
  console.error("Mutation checks failed:", error);

  process.exitCode = 1;
});
