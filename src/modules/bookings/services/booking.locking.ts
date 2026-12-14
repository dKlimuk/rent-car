import "server-only";

import type { DbTransaction } from "@/db/types";
import {
  getBookingCarId,
  lockCarById,
  lockBookingById,
} from "../data/booking.queries";
import { BookingError } from "./booking.errors";

export async function lockExistingBooking(
  tx: DbTransaction,
  bookingId: number,
) {
  const carId = await getBookingCarId(tx, bookingId);

  if (carId === undefined) {
    throw new BookingError("BOOKING_NOT_FOUND");
  }

  const car = await lockCarById(tx, carId);

  if (!car) {
    throw new BookingError("CAR_NOT_FOUND");
  }

  const booking = await lockBookingById(tx, bookingId, carId);

  if (!booking) {
    throw new BookingError("BOOKING_NOT_FOUND");
  }

  return { car, booking };
}
