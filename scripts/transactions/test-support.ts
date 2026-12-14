import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { bookings, cars } from "@/db/schema";
import { lockCarById } from "@/modules/bookings/data/booking.queries";
import {
  BookingError,
  type BookingErrorCode,
} from "@/modules/bookings/services/booking.errors";
import type { CreateBookingInput } from "@/modules/bookings/services/booking.transactions";

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export function assertLocalTestEnvironment() {
  assert.notEqual(process.env.NODE_ENV, "production");
  assert.equal(
    process.env.ALLOW_BOOKING_TESTS,
    "true",
    "Set ALLOW_BOOKING_TESTS=true for this local test run",
  );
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

export function isBookingError(code: BookingErrorCode) {
  return (error: unknown) =>
    error instanceof BookingError && error.code === code;
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * HOUR_MS);
}

export function futurePickup(): Date {
  const date = new Date(Date.now() + 7 * DAY_MS);
  date.setUTCHours(9, 0, 0, 0);
  return date;
}

export function bookingInput(
  carId: number,
  pickupAt: Date,
  durationHours = 24,
): CreateBookingInput {
  return {
    carId,
    pickupAt,
    returnAt: addHours(pickupAt, durationHours),
    customerName: "Transaction Test",
    customerPhone: "0000000000",
    customerEmail: "test@example.invalid",
    customerComment: "Temporary isolated booking fixture",
  };
}

export async function makeTestCar(carIds: number[], isActive = true) {
  const slug = `booking-tx-test-${randomUUID()}`;
  const [car] = await db
    .insert(cars)
    .values({
      slug,
      brand: "Test",
      model: "Fixture",
      year: 2023,
      category: "compact",
      transmission: "automatic",
      fuelType: "petrol",
      seats: 4,
      dailyRateMinor: 15_000,
      description: "Temporary isolated test car",
      imageUrl: "/images/cars/placeholder.svg",
      isActive,
    })
    .returning({ id: cars.id, dailyRateMinor: cars.dailyRateMinor });
  assert.ok(car);
  carIds.push(car.id);
  console.log(`Test fixture: ${slug} (ID ${car.id})`);
  return car;
}

export async function updateTestCar(
  carId: number,
  changes: { dailyRateMinor?: number; isActive?: boolean },
) {
  await db.transaction(
    async (tx) => {
      assert.ok(await lockCarById(tx, carId));
      await tx
        .update(cars)
        .set({ ...changes, updatedAt: new Date() })
        .where(eq(cars.id, carId));
    },
    { isolationLevel: "read committed" },
  );
}

export async function readBooking(bookingId: number) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);
  assert.ok(booking, "Test booking not found");
  return booking;
}

export async function cleanupTestCars(carIds: number[]) {
  if (!carIds.length) return;
  await db.transaction(async (tx) => {
    // These IDs belong exclusively to newly created fixtures, not seed data.
    for (const id of [...carIds].sort((a, b) => a - b)) {
      await lockCarById(tx, id);
    }
    await tx.delete(bookings).where(inArray(bookings.carId, carIds));
    await tx.delete(cars).where(inArray(cars.id, carIds));
  });
  console.log("Test fixtures removed");
}
