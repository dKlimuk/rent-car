import "dotenv/config";

import { sql } from "drizzle-orm";

import { cars, bookings } from "@/db/schema";

import { carSeedData } from "./seed/cars";
import { createBookingSeedData, getSeedBaseDate } from "./seed/bookings";

const DAY_MS = 24 * 60 * 60 * 1000;

function assertSafeEnvironment() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is forbidden in production");
  }

  if (process.env.ALLOW_DEV_SEED !== "true") {
    throw new Error("Development seed is not allowed");
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined");
  }

  const url = new URL(databaseUrl);
  const expectedPort = process.env.POSTGRES_PORT || "5432";

  const isLocalDatabase =
    (url.protocol === "postgresql:" || url.protocol === "postgres:") &&
    url.hostname === "127.0.0.1" &&
    (url.port || "5432") === expectedPort &&
    url.pathname === "/car_rental" &&
    url.username === "car_rental" &&
    !url.search &&
    !url.hash;

  if (!isLocalDatabase) {
    throw new Error("Seeding is allowed only for the local database");
  }

  console.log("Environment safety check passed");
}

async function main() {
  console.log("Starting database seed...\n");

  assertSafeEnvironment();

  const baseDate = getSeedBaseDate();
  const bookingSeedData = createBookingSeedData(baseDate);

  // Cars must exist before historical bookings are created.
  const carCreatedAt = new Date(baseDate.getTime() - 60 * DAY_MS);

  const preparedCars = carSeedData.map((car) => ({
    ...car,
    createdAt: carCreatedAt,
    updatedAt: carCreatedAt,
  }));

  const { db } = await import("@/db");

  try {
    const result = await db.transaction(
      async (tx) => {
        await tx.execute(sql`
          LOCK TABLE ${cars}, ${bookings}
          IN SHARE ROW EXCLUSIVE MODE NOWAIT
        `);

        const existingCars = await tx
          .select({ id: cars.id })
          .from(cars)
          .limit(1);

        const existingBookings = await tx
          .select({ id: bookings.id })
          .from(bookings)
          .limit(1);

        if (existingCars.length > 0 || existingBookings.length > 0) {
          throw new Error("Seed aborted: database is not empty");
        }

        console.log("Business tables are empty");

        const insertedCars = await tx
          .insert(cars)
          .values(preparedCars)
          .returning({
            id: cars.id,
            slug: cars.slug,
          });

        console.log(`Cars inserted: ${insertedCars.length}`);

        const carIdsBySlug = new Map(
          insertedCars.map(({ slug, id }) => [slug, id]),
        );

        const preparedBookings = bookingSeedData.map(
          ({ carSlug, ...booking }) => {
            const carId = carIdsBySlug.get(carSlug);

            if (carId === undefined) {
              throw new Error(`Car ID not found for slug: ${carSlug}`);
            }

            return {
              ...booking,
              carId,
            };
          },
        );

        const insertedBookings = await tx
          .insert(bookings)
          .values(preparedBookings)
          .returning({
            id: bookings.id,
          });

        console.log(`Bookings inserted: ${insertedBookings.length}`);

        return {
          carsCount: insertedCars.length,
          bookingsCount: insertedBookings.length,
        };
      },
      {
        isolationLevel: "read committed",
      },
    );

    console.log("\nTransaction committed");

    console.table(result);

    console.log("Database seed completed successfully");
  } finally {
    await db.$client.end();

    console.log("Database connection closed");
  }
}

main().catch((error: unknown) => {
  console.error("\nDatabase seed failed:");

  console.error(error instanceof Error ? error.message : "Unknown error");

  process.exitCode = 1;
});
