import "server-only";

import { db } from "@/db";
import type { DbTransaction } from "@/db/types";
import { hasBookingConflict } from "../data/availability.queries";
import { lockCarById } from "../data/booking.queries";
import {
  insertBooking,
  updateBookingPeriod,
  updateBookingStatus,
} from "../data/booking.mutations";
import { BookingError, mapBookingTransactionError } from "./booking.errors";
import { lockExistingBooking } from "./booking.locking";
import { calculateBookingPrice } from "./booking.pricing";

export type RescheduleBookingInput = {
  pickupAt: Date;
  returnAt: Date;
};

export type CreateBookingInput = RescheduleBookingInput & {
  carId: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  customerComment?: string | null;
};

const bookingTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Minsk",
  minute: "2-digit",
  second: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

function isValidBookingTime(date: Date): boolean {
  const parts = bookingTimeFormatter.formatToParts(date);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  const second = Number(parts.find((part) => part.type === "second")?.value);

  return minute % 30 === 0 && second === 0 && date.getUTCMilliseconds() === 0;
}

// Call after pricing has checked that the dates and duration are valid.
function assertBookingTime(pickupAt: Date, returnAt: Date): void {
  if (pickupAt.getTime() < Date.now()) {
    throw new BookingError("BOOKING_PERIOD_IN_PAST");
  }

  if (!isValidBookingTime(pickupAt) || !isValidBookingTime(returnAt)) {
    throw new BookingError("INVALID_BOOKING_PERIOD");
  }
}

function assertActiveCar(car: { isActive: boolean }): void {
  if (!car.isActive) throw new BookingError("CAR_INACTIVE");
}

function assertBookingNotStarted(pickupAt: Date): void {
  if (pickupAt.getTime() <= Date.now()) {
    throw new BookingError("BOOKING_ALREADY_STARTED");
  }
}

async function runBookingTransaction<T>(
  operation: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  try {
    return await db.transaction(operation, {
      isolationLevel: "read committed",
    });
  } catch (error: unknown) {
    // Map only after the transaction has rolled back.
    throw mapBookingTransactionError(error);
  }
}

async function assertAvailable(
  tx: DbTransaction,
  carId: number,
  period: RescheduleBookingInput,
  excludeBookingId?: number,
): Promise<void> {
  if (await hasBookingConflict(tx, { carId, ...period, excludeBookingId })) {
    throw new BookingError("BOOKING_CONFLICT");
  }
}

// All inputs are internal, typed server data. Boundary validation and authorization
// must be added before exposing these operations via Server Actions.
export async function createBooking(input: CreateBookingInput) {
  return runBookingTransaction(async (tx) => {
    const car = await lockCarById(tx, input.carId);
    if (!car) throw new BookingError("CAR_NOT_FOUND");
    assertActiveCar(car);

    const period = { pickupAt: input.pickupAt, returnAt: input.returnAt };
    const pricing = calculateBookingPrice({
      ...period,
      dailyRateMinor: car.dailyRateMinor,
    });
    assertBookingTime(period.pickupAt, period.returnAt);
    await assertAvailable(tx, car.id, period);
    assertBookingTime(period.pickupAt, period.returnAt);

    return insertBooking(tx, {
      carId: car.id,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      customerComment: input.customerComment,
      ...period,
      dailyRateMinor: car.dailyRateMinor,
      ...pricing,
    });
  });
}

export async function confirmBooking(bookingId: number) {
  return runBookingTransaction(async (tx) => {
    const { car, booking } = await lockExistingBooking(tx, bookingId);
    if (booking.status !== "pending") {
      throw new BookingError("INVALID_BOOKING_STATUS");
    }

    // Proposed conservative MVP policy; requires product confirmation.
    assertActiveCar(car);
    assertBookingNotStarted(booking.pickupAt);

    await assertAvailable(
      tx,
      car.id,
      {
        pickupAt: booking.pickupAt,
        returnAt: booking.returnAt,
      },
      booking.id,
    );
    assertBookingNotStarted(booking.pickupAt);

    return updateBookingStatus(tx, booking.id, car.id, "confirmed");
  });
}

export async function rescheduleBooking(
  bookingId: number,
  input: RescheduleBookingInput,
) {
  return runBookingTransaction(async (tx) => {
    const { car, booking } = await lockExistingBooking(tx, bookingId);
    if (booking.status !== "pending" && booking.status !== "confirmed") {
      throw new BookingError("INVALID_BOOKING_STATUS");
    }

    // Proposed inactive-car policy; before-start rule follows BR-14 baseline.
    assertActiveCar(car);
    assertBookingNotStarted(booking.pickupAt);

    const period = { pickupAt: input.pickupAt, returnAt: input.returnAt };
    const pricing = calculateBookingPrice({
      ...period,
      dailyRateMinor: booking.dailyRateMinor,
    });
    assertBookingTime(period.pickupAt, period.returnAt);
    await assertAvailable(tx, car.id, period, booking.id);
    assertBookingNotStarted(booking.pickupAt);
    assertBookingTime(period.pickupAt, period.returnAt);

    return updateBookingPeriod(tx, booking.id, car.id, {
      ...period,
      ...pricing,
    });
  });
}

export async function cancelBooking(bookingId: number) {
  return runBookingTransaction(async (tx) => {
    const { car, booking } = await lockExistingBooking(tx, bookingId);
    if (booking.status !== "pending" && booking.status !== "confirmed") {
      throw new BookingError("INVALID_BOOKING_STATUS");
    }

    // Proposed policy: expired pending may be closed; started confirmed may not.
    if (booking.status === "confirmed")
      assertBookingNotStarted(booking.pickupAt);

    return updateBookingStatus(tx, booking.id, car.id, "cancelled");
  });
}

export async function rejectBooking(bookingId: number) {
  return runBookingTransaction(async (tx) => {
    const { car, booking } = await lockExistingBooking(tx, bookingId);
    if (booking.status !== "pending") {
      throw new BookingError("INVALID_BOOKING_STATUS");
    }

    return updateBookingStatus(tx, booking.id, car.id, "rejected");
  });
}
