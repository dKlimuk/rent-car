import "dotenv/config";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { cars, bookings } from "@/db/schema";

async function main() {
  try {
    // 1. Select all cars
    console.log("\n=== 1. All cars ===");

    const allCars = await db.select().from(cars);

    console.log("Total cars:", allCars.length);
    console.table(allCars);

    // 2. Partial select
    console.log("\n=== 2. Car summary ===");

    const carSummary = await db
      .select({
        id: cars.id,
        brand: cars.brand,
        model: cars.model,
        dailyRateMinor: cars.dailyRateMinor,
      })
      .from(cars)
      .orderBy(cars.id);

    console.table(carSummary);

    // 3. Select active cars
    console.log("\n=== 3. Active cars ===");

    const activeCarsQuery = db
      .select({
        slug: cars.slug,
        brand: cars.brand,
        model: cars.model,
        category: cars.category,
      })
      .from(cars)
      .where(eq(cars.isActive, true));

    console.log(activeCarsQuery.toSQL());

    const activeCars = await activeCarsQuery;

    console.log("Active cars:", activeCars.length);
    console.table(activeCars);

    // 4. Find a car by slug
    console.log("\n=== 4. Find car by slug ===");

    const [car] = await db
      .select()
      .from(cars)
      .where(eq(cars.slug, "toyota-camry-2023-01"))
      .limit(1);

    if (car) {
      console.table([car]);
    } else {
      console.log("Car not found");
    }

    // 5. Select first five bookings
    console.log("\n=== 5. First five bookings ===");

    const firstBookings = await db
      .select({
        id: bookings.id,
        carId: bookings.carId,
        status: bookings.status,
        pickupAt: bookings.pickupAt,
        returnAt: bookings.returnAt,
        rentalDays: bookings.rentalDays,
        totalPriceMinor: bookings.totalPriceMinor,
      })
      .from(bookings)
      .orderBy(bookings.id)
      .limit(5);

    console.table(firstBookings);
  } catch (error) {
    console.error("Query execution failed:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();

    console.log("\nDatabase connection closed");
  }
}

void main();
