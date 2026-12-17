import "server-only";

import { and, eq, ne, notExists, sql, type SQL } from "drizzle-orm";

import type { db } from "@/db";
import { bookings, type cars } from "@/db/schema";
import type { RentalPeriod } from "../rental-period.types";

type QueryExecutor = Pick<typeof db, "select">;

type BookingConflictInput = RentalPeriod & {
  carId: number;
  excludeBookingId?: number;
};

type BookingConflictQueryInput = Omit<BookingConflictInput, "carId"> & {
  carId: number | typeof cars.id;
};

function buildBookingConflictQuery(
  executor: QueryExecutor,
  { carId, pickupAt, returnAt, excludeBookingId }: BookingConflictQueryInput,
) {
  if (
    !Number.isFinite(pickupAt.getTime()) ||
    !Number.isFinite(returnAt.getTime()) ||
    returnAt <= pickupAt
  ) {
    throw new Error("Invalid booking period");
  }

  const pickupAtIso = pickupAt.toISOString();
  const returnAtIso = returnAt.toISOString();

  const existingPeriod = sql`
    tstzrange(
      ${bookings.pickupAt},
      (
        (${bookings.returnAt} AT TIME ZONE 'UTC')
        + interval '60 minutes'
      ) AT TIME ZONE 'UTC',
      '[)'
    )
  `;

  const requestedPeriod = sql`
    tstzrange(
      ${pickupAtIso}::timestamptz,
      (
        (${returnAtIso}::timestamptz AT TIME ZONE 'UTC')
        + interval '60 minutes'
      ) AT TIME ZONE 'UTC',
      '[)'
    )
  `;

  return executor
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.carId, carId),
        sql`${bookings.status} = 'confirmed'`,
        sql`${existingPeriod} && ${requestedPeriod}`,
        excludeBookingId !== undefined
          ? ne(bookings.id, excludeBookingId)
          : undefined,
      ),
    );
}

export async function hasBookingConflict(
  executor: QueryExecutor,
  input: BookingConflictInput,
): Promise<boolean> {
  const conflicts = await buildBookingConflictQuery(executor, input).limit(1);

  return conflicts.length > 0;
}

export function buildCarAvailabilityCondition(
  executor: QueryExecutor,
  carId: typeof cars.id,
  period: RentalPeriod,
): SQL {
  return notExists(
    buildBookingConflictQuery(executor, {
      carId,
      ...period,
    }),
  );
}
