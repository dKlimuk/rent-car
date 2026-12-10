import assert from "node:assert/strict";

import { carSeedData } from "./cars";
import { createBookingSeedData, getSeedBaseDate } from "./bookings";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const BUFFER_MS = HOUR_MS;
const MAX_RENTAL_DAYS = 45;

const baseDate = getSeedBaseDate();
const bookingSeedData = createBookingSeedData(baseDate);

function validateCars() {
  assert.equal(carSeedData.length, 15);

  const slugs = new Set(carSeedData.map((car) => car.slug));

  assert.equal(slugs.size, carSeedData.length, "Car slugs must be unique");

  assert.equal(carSeedData.filter((car) => car.isActive).length, 13);

  assert.equal(carSeedData.filter((car) => car.isActive === false).length, 2);

  assert.equal(new Set(carSeedData.map((car) => car.category)).size, 5);

  assert.equal(new Set(carSeedData.map((car) => car.fuelType)).size, 5);

  assert.equal(new Set(carSeedData.map((car) => car.transmission)).size, 2);

  for (const car of carSeedData) {
    assert.ok(
      Number.isInteger(car.dailyRateMinor) && car.dailyRateMinor > 0,
      `Invalid daily rate: ${car.slug}`,
    );

    assert.ok(
      Number.isInteger(car.seats) && car.seats > 0,
      `Invalid seats: ${car.slug}`,
    );

    assert.ok(
      Number.isInteger(car.year) && car.year >= 1886,
      `Invalid year: ${car.slug}`,
    );
  }

  console.log("Cars validation passed");
}

function validateBookings() {
  assert.equal(bookingSeedData.length, 30);

  const expectedStatuses = {
    confirmed: 12,
    pending: 10,
    rejected: 4,
    cancelled: 4,
  };

  for (const [status, count] of Object.entries(expectedStatuses)) {
    assert.equal(
      bookingSeedData.filter((booking) => booking.status === status).length,
      count,
      `Unexpected number of ${status} bookings`,
    );
  }

  const carsBySlug = new Map(carSeedData.map((car) => [car.slug, car]));

  for (const booking of bookingSeedData) {
    const car = carsBySlug.get(booking.carSlug);

    assert.ok(car, `Unknown car: ${booking.carSlug}`);

    const durationMs = booking.returnAt.getTime() - booking.pickupAt.getTime();

    assert.ok(
      Number.isFinite(durationMs) && durationMs > 0,
      "Invalid rental period",
    );

    assert.ok(
      durationMs <= MAX_RENTAL_DAYS * DAY_MS,
      "Maximum rental duration exceeded",
    );

    assert.equal(
      booking.rentalDays,
      Math.ceil(durationMs / DAY_MS),
      "Invalid rental days",
    );

    assert.ok(
      Number.isInteger(booking.dailyRateMinor) && booking.dailyRateMinor > 0,
      "Invalid booking daily rate",
    );

    assert.equal(
      booking.totalPriceMinor,
      BigInt(booking.dailyRateMinor) * BigInt(booking.rentalDays),
      "Invalid total price",
    );

    assert.ok(
      booking.createdAt.getTime() <= booking.updatedAt.getTime(),
      "Invalid booking timestamps",
    );

    assert.ok(
      booking.updatedAt.getTime() < booking.pickupAt.getTime(),
      "Booking timestamps must precede pickup",
    );

    for (const date of [booking.pickupAt, booking.returnAt]) {
      assert.equal(
        date.getTime() % (30 * 60 * 1000),
        0,
        "Invalid 30-minute time step",
      );
    }

    if (car.isActive === false) {
      assert.ok(
        booking.returnAt.getTime() < baseDate.getTime(),
        "Inactive car must have historical bookings only",
      );
    }
  }

  console.log("Bookings validation passed");
}

type SeedBooking = (typeof bookingSeedData)[number];

function hasConflict(first: SeedBooking, second: SeedBooking) {
  return (
    first.carSlug === second.carSlug &&
    first.pickupAt.getTime() < second.returnAt.getTime() + BUFFER_MS &&
    second.pickupAt.getTime() < first.returnAt.getTime() + BUFFER_MS
  );
}

function validateBookingConflicts() {
  const confirmed = bookingSeedData.filter(
    (booking) => booking.status === "confirmed",
  );

  const pending = bookingSeedData.filter(
    (booking) => booking.status === "pending",
  );

  for (let i = 0; i < confirmed.length; i++) {
    for (let j = i + 1; j < confirmed.length; j++) {
      const first = confirmed[i];
      const second = confirmed[j];

      assert.ok(
        !hasConflict(first, second),
        `Confirmed booking conflict: ${first.carSlug}`,
      );
    }
  }

  assert.ok(
    pending.some((first, index) =>
      pending.slice(index + 1).some((second) => hasConflict(first, second)),
    ),
    "Missing overlapping pending bookings",
  );

  let overlappingPendingCount = 0;

  for (const request of pending) {
    for (const booking of confirmed) {
      if (hasConflict(request, booking)) {
        overlappingPendingCount++;

        assert.ok(
          request.createdAt.getTime() < booking.updatedAt.getTime(),
          "Pending request was created after confirmation",
        );
      }
    }
  }

  assert.ok(
    overlappingPendingCount > 0,
    "Missing pending and confirmed overlap scenario",
  );

  console.log("Booking conflicts validation passed");
}

function validateSpecialScenarios() {
  assert.ok(
    bookingSeedData.some((booking) => booking.rentalDays === MAX_RENTAL_DAYS),
    "Missing maximum rental duration scenario",
  );

  assert.ok(
    bookingSeedData.some((booking) => {
      const car = carSeedData.find((item) => item.slug === booking.carSlug);

      return car && booking.dailyRateMinor !== car.dailyRateMinor;
    }),
    "Missing price snapshot scenario",
  );

  assert.ok(
    carSeedData.some(
      (car) =>
        car.isActive &&
        !bookingSeedData.some((booking) => booking.carSlug === car.slug),
    ),
    "Missing active car without bookings",
  );

  assert.ok(
    bookingSeedData.some((booking) => booking.customerEmail === null),
    "Missing nullable email scenario",
  );

  assert.ok(
    bookingSeedData.some((booking) => booking.customerComment === null),
    "Missing nullable comment scenario",
  );

  console.log("Special scenarios validation passed");
}

function validateReproducibility() {
  assert.deepEqual(
    bookingSeedData,
    createBookingSeedData(baseDate),
    "Seed data must be reproducible",
  );

  console.log("Reproducibility validation passed");
}

function main() {
  console.log("Validating seed data...\n");

  validateCars();
  validateBookings();
  validateBookingConflicts();
  validateSpecialScenarios();
  validateReproducibility();

  console.log("\nAll seed data checks passed");
}

main();
