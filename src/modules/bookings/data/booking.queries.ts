import "server-only";

import { and, eq } from "drizzle-orm";

import type { DbTransaction } from "@/db/types";
import { cars, bookings } from "@/db/schema";

export async function getBookingCarId(
  tx: DbTransaction,
  bookingId: number,
): Promise<number | undefined> {
  const [booking] = await tx
    .select({
      carId: bookings.carId,
    })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  return booking?.carId;
}

export async function lockCarById(tx: DbTransaction, carId: number) {
  const [car] = await tx
    .select({
      id: cars.id,
      isActive: cars.isActive,
      dailyRateMinor: cars.dailyRateMinor,
    })
    .from(cars)
    .where(eq(cars.id, carId))
    .limit(1)
    .for("update");

  return car;
}

export async function lockBookingById(
  tx: DbTransaction,
  bookingId: number,
  carId: number,
) {
  const [booking] = await tx
    .select({
      id: bookings.id,
      carId: bookings.carId,
      status: bookings.status,
      pickupAt: bookings.pickupAt,
      returnAt: bookings.returnAt,
      dailyRateMinor: bookings.dailyRateMinor,
      rentalDays: bookings.rentalDays,
      totalPriceMinor: bookings.totalPriceMinor,
      updatedAt: bookings.updatedAt,
    })
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.carId, carId)))
    .limit(1)
    .for("update");

  return booking;
}
