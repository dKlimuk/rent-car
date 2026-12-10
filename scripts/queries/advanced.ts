import "dotenv/config";

import { and, or, eq, gte, lte, asc, desc, isNull, count } from "drizzle-orm";

import { db } from "@/db";
import { cars, bookings } from "@/db/schema";

async function main() {
  try {
    // 1. Filter cars by transmission and price
    console.log("\n=== 1. Filtered cars ===");

    const filteredCarsQuery = db
      .select({
        slug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        transmission: cars.transmission,
        dailyRateMinor: cars.dailyRateMinor,
      })
      .from(cars)
      .where(
        and(
          eq(cars.isActive, true),
          eq(cars.transmission, "automatic"),
          gte(cars.dailyRateMinor, 8000),
          lte(cars.dailyRateMinor, 15000),
        ),
      )
      .orderBy(asc(cars.dailyRateMinor), asc(cars.slug));

    console.log(filteredCarsQuery.toSQL());

    const filteredCars = await filteredCarsQuery;

    console.log("Total:", filteredCars.length);
    console.table(filteredCars);

    // 2. Filter cars by multiple categories
    console.log("\n=== 2. Compact or midsize cars ===");

    const carsByCategory = await db
      .select({
        slug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        category: cars.category,
      })
      .from(cars)
      .where(
        and(
          eq(cars.isActive, true),
          or(eq(cars.category, "compact"), eq(cars.category, "midsize")),
        ),
      )
      .orderBy(asc(cars.category), asc(cars.slug));

    console.log("Total:", carsByCategory.length);
    console.table(carsByCategory);

    // 3. Pending bookings with car details
    console.log("\n=== 3. Pending bookings with cars ===");

    const pendingBookings = await db
      .select({
        bookingId: bookings.id,
        carId: cars.id,
        carSlug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        status: bookings.status,
        createdAt: bookings.createdAt,
        pickupAt: bookings.pickupAt,
        returnAt: bookings.returnAt,
        totalPriceMinor: bookings.totalPriceMinor,
      })
      .from(bookings)
      .innerJoin(cars, eq(bookings.carId, cars.id))
      .where(eq(bookings.status, "pending"))
      .orderBy(desc(bookings.createdAt), desc(bookings.id));

    console.log("Total:", pendingBookings.length);
    console.table(pendingBookings);

    // 4. Cars without bookings
    console.log("\n=== 4. Cars without bookings ===");

    const carsWithoutBookings = await db
      .select({
        slug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        isActive: cars.isActive,
      })
      .from(cars)
      .leftJoin(bookings, eq(cars.id, bookings.carId))
      .where(isNull(bookings.id))
      .orderBy(asc(cars.slug));

    console.log("Total:", carsWithoutBookings.length);
    console.table(carsWithoutBookings);

    // 5. Count bookings by status
    console.log("\n=== 5. Bookings by status ===");

    const bookingsByStatus = await db
      .select({
        status: bookings.status,
        total: count(),
      })
      .from(bookings)
      .groupBy(bookings.status)
      .orderBy(asc(bookings.status));

    console.table(bookingsByStatus);

    // 6. Count bookings for each car
    console.log("\n=== 6. Bookings per car ===");

    const bookingCount = count(bookings.id);

    const bookingsPerCar = await db
      .select({
        carId: cars.id,
        slug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        totalBookings: bookingCount,
      })
      .from(cars)
      .leftJoin(bookings, eq(cars.id, bookings.carId))
      .groupBy(cars.id, cars.slug, cars.brand, cars.model)
      .orderBy(desc(bookingCount), asc(cars.slug));

    console.table(bookingsPerCar);
  } catch (error) {
    console.error("Query execution failed:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();

    console.log("\nDatabase connection closed");
  }
}

void main();
