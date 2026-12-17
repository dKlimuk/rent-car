import "dotenv/config";

import assert from "node:assert/strict";
import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { cars, bookings } from "@/db/schema";

import { hasBookingConflict } from "@/modules/bookings/data/availability.queries";
import { buildCarAvailabilityCondition } from "@/modules/bookings/availability";

const MINUTE_MS = 60 * 1000;

type BookingStatus = typeof bookings.$inferSelect.status;

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

async function getCarId(slug: string): Promise<number> {
  const [car] = await db
    .select({ id: cars.id })
    .from(cars)
    .where(eq(cars.slug, slug))
    .limit(1);

  assert.ok(car, `Car not found: ${slug}`);

  return car.id;
}

async function getBookings(carId: number, status: BookingStatus) {
  return db
    .select({
      id: bookings.id,
      pickupAt: bookings.pickupAt,
      returnAt: bookings.returnAt,
    })
    .from(bookings)
    .where(and(eq(bookings.carId, carId), eq(bookings.status, status)))
    .orderBy(asc(bookings.pickupAt), asc(bookings.id));
}

type ConflictInput = Parameters<typeof hasBookingConflict>[1];

async function check(name: string, input: ConflictInput, expected: boolean) {
  const actual = await hasBookingConflict(db, input);

  assert.equal(actual, expected, name);

  if (input.excludeBookingId === undefined) {
    const availableCars = await db
      .select({ id: cars.id })
      .from(cars)
      .where(
        and(
          eq(cars.id, input.carId),
          buildCarAvailabilityCondition(db, cars.id, {
            pickupAt: input.pickupAt,
            returnAt: input.returnAt,
          }),
        ),
      );

    assert.equal(
      availableCars.length > 0,
      !expected,
      `${name}: availability condition`,
    );
  }

  console.log(`PASS: ${name}`);
}

async function main() {
  try {
    const camryId = await getCarId("toyota-camry-2023-01");

    const confirmed = await getBookings(camryId, "confirmed");

    assert.equal(confirmed.length, 2);

    const [first, last] = confirmed;

    // 1. Full overlap
    await check(
      "Full confirmed overlap",
      {
        carId: camryId,
        pickupAt: first.pickupAt,
        returnAt: first.returnAt,
      },
      true,
    );

    // 2. Partial overlap
    await check(
      "Partial confirmed overlap",
      {
        carId: camryId,
        pickupAt: addMinutes(first.pickupAt, -120),
        returnAt: addMinutes(first.pickupAt, 30),
      },
      true,
    );

    // 3-4. Buffer after an existing booking
    for (const gap of [30, 60]) {
      await check(
        `Pickup ${gap} minutes after return`,
        {
          carId: camryId,
          pickupAt: addMinutes(last.returnAt, gap),
          returnAt: addMinutes(last.returnAt, gap + 120),
        },
        gap < 60,
      );
    }

    // 5-6. Buffer before an existing booking
    for (const gap of [30, 60]) {
      await check(
        `Return ${gap} minutes before next pickup`,
        {
          carId: camryId,
          pickupAt: addMinutes(first.pickupAt, -gap - 120),
          returnAt: addMinutes(first.pickupAt, -gap),
        },
        gap < 60,
      );
    }

    // 7. Pending bookings do not block
    const pending = await getBookings(camryId, "pending");

    const pendingOnly = pending.at(-1);

    assert.ok(pendingOnly);

    await check(
      "Pending-only period",
      {
        carId: camryId,
        pickupAt: pendingOnly.pickupAt,
        returnAt: pendingOnly.returnAt,
      },
      false,
    );

    // 8-9. Rejected and cancelled do not block
    const nonBlockingCases = [
      {
        slug: "renault-sandero-2020",
        status: "rejected",
      },
      {
        slug: "volkswagen-touran-2022",
        status: "cancelled",
      },
    ] as const;

    for (const { slug, status } of nonBlockingCases) {
      const carId = await getCarId(slug);

      const [booking] = await getBookings(carId, status);

      assert.ok(booking);

      await check(
        `${status} booking does not block`,
        {
          carId,
          pickupAt: booking.pickupAt,
          returnAt: booking.returnAt,
        },
        false,
      );
    }

    // 10. Exclude current booking
    await check(
      "Exclude current confirmed booking",
      {
        carId: camryId,
        pickupAt: first.pickupAt,
        returnAt: first.returnAt,
        excludeBookingId: first.id,
      },
      false,
    );

    // 11. Exclusion must not hide another conflict
    await check(
      "Another confirmed booking still blocks",
      {
        carId: camryId,
        pickupAt: last.pickupAt,
        returnAt: last.returnAt,
        excludeBookingId: first.id,
      },
      true,
    );

    // 12. Other cars do not block
    const sanderoId = await getCarId("renault-sandero-2020");

    await check(
      "Different car",
      {
        carId: sanderoId,
        pickupAt: first.pickupAt,
        returnAt: first.returnAt,
      },
      false,
    );

    // 13. Transaction executor
    await db.transaction(
      async (tx) => {
        const conflict = await hasBookingConflict(tx, {
          carId: camryId,
          pickupAt: first.pickupAt,
          returnAt: first.returnAt,
        });

        assert.equal(conflict, true);

        console.log("PASS: Transaction executor");
      },
      {
        isolationLevel: "read committed",
      },
    );

    // 14. Invalid booking period
    await assert.rejects(
      () =>
        hasBookingConflict(db, {
          carId: camryId,
          pickupAt: first.pickupAt,
          returnAt: first.pickupAt,
        }),
      /Invalid booking period/,
    );

    // 15. Correlated availability query
    const period = {
      pickupAt: first.pickupAt,
      returnAt: first.returnAt,
    };

    const query = db
      .select({ id: cars.id })
      .from(cars)
      .where(buildCarAvailabilityCondition(db, cars.id, period));

    const generatedQuery = query.toSQL();

    console.log("\nGenerated SQL:");
    console.log(generatedQuery.sql);
    console.log("Parameters:", generatedQuery.params);

    assert.match(generatedQuery.sql, /not exists/i);

    assert.match(generatedQuery.sql, /"bookings"\."car_id"\s*=\s*"cars"\."id"/);

    const availableCars = await query;

    const availableCarIds = availableCars.map((car) => car.id);

    assert.ok(
      !availableCarIds.includes(camryId),
      "Conflicting car must be excluded",
    );

    assert.ok(
      availableCarIds.includes(sanderoId),
      "Non-conflicting car must remain available",
    );

    console.log("PASS: Correlated availability query");

    // 16. Invalid period in availability condition
    assert.throws(
      () =>
        buildCarAvailabilityCondition(db, cars.id, {
          pickupAt: first.pickupAt,
          returnAt: first.pickupAt,
        }),
      /Invalid booking period/,
    );

    console.log("PASS: Invalid availability period");

    console.log("\nAll 16 availability checks passed.");
  } finally {
    await db.$client.end();

    console.log("Database connection closed");
  }
}

main().catch((error: unknown) => {
  console.error("Availability checks failed:", error);

  process.exitCode = 1;
});
