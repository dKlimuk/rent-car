import "server-only";

import { and, eq, ne, sql } from "drizzle-orm";

import type { db } from "@/db";
import { bookings } from "@/db/schema";

type QueryExecutor = Pick<typeof db, "select">;

type BookingConflictInput = {
  carId: number;
  pickupAt: Date;
  returnAt: Date;
  excludeBookingId?: number;
};

export async function hasBookingConflict(
  executor: QueryExecutor,
  { carId, pickupAt, returnAt, excludeBookingId }: BookingConflictInput,
): Promise<boolean> {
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

  const conflicts = await executor
    .select({
      id: bookings.id,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.carId, carId),
        eq(bookings.status, "confirmed"),
        sql`${existingPeriod} && ${requestedPeriod}`,
        excludeBookingId !== undefined
          ? ne(bookings.id, excludeBookingId)
          : undefined,
      ),
    )
    .limit(1);

  return conflicts.length > 0;
}
