import "server-only";

import { and, eq } from "drizzle-orm";

import type { DbTransaction } from "@/db/types";
import { bookings } from "@/db/schema";

type NewBooking = typeof bookings.$inferInsert;

type BookingStatus = typeof bookings.$inferSelect.status;

type InsertBookingInput = Pick<
  NewBooking,
  | "carId"
  | "customerName"
  | "customerPhone"
  | "customerEmail"
  | "customerComment"
  | "pickupAt"
  | "returnAt"
  | "dailyRateMinor"
  | "rentalDays"
  | "totalPriceMinor"
>;

type UpdateBookingPeriodInput = Pick<
  NewBooking,
  "pickupAt" | "returnAt" | "rentalDays" | "totalPriceMinor"
>;

const bookingMutationFields = {
  id: bookings.id,
  carId: bookings.carId,
  status: bookings.status,
  pickupAt: bookings.pickupAt,
  returnAt: bookings.returnAt,
  dailyRateMinor: bookings.dailyRateMinor,
  rentalDays: bookings.rentalDays,
  totalPriceMinor: bookings.totalPriceMinor,
  updatedAt: bookings.updatedAt,
};

export async function insertBooking(
  tx: DbTransaction,
  input: InsertBookingInput,
) {
  const [booking] = await tx
    .insert(bookings)
    .values({
      carId: input.carId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      customerComment: input.customerComment,
      pickupAt: input.pickupAt,
      returnAt: input.returnAt,
      dailyRateMinor: input.dailyRateMinor,
      rentalDays: input.rentalDays,
      totalPriceMinor: input.totalPriceMinor,
      status: "pending",
    })
    .returning(bookingMutationFields);

  if (!booking) {
    throw new Error("Booking insert returned no row");
  }

  return booking;
}

export async function updateBookingStatus(
  tx: DbTransaction,
  bookingId: number,
  carId: number,
  status: Exclude<BookingStatus, "pending">,
) {
  const [booking] = await tx
    .update(bookings)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(and(eq(bookings.id, bookingId), eq(bookings.carId, carId)))
    .returning(bookingMutationFields);

  if (!booking) {
    throw new Error("Booking status update returned no row");
  }

  return booking;
}

export async function updateBookingPeriod(
  tx: DbTransaction,
  bookingId: number,
  carId: number,
  input: UpdateBookingPeriodInput,
) {
  const [booking] = await tx
    .update(bookings)
    .set({
      pickupAt: input.pickupAt,
      returnAt: input.returnAt,
      rentalDays: input.rentalDays,
      totalPriceMinor: input.totalPriceMinor,
      updatedAt: new Date(),
    })
    .where(and(eq(bookings.id, bookingId), eq(bookings.carId, carId)))
    .returning(bookingMutationFields);

  if (!booking) {
    throw new Error("Booking period update returned no row");
  }

  return booking;
}
