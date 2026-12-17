import "dotenv/config";

import assert from "node:assert/strict";

import { db } from "@/db";
import {
  findActiveCars,
  findActiveCarBySlug,
} from "@/modules/cars/data/car.queries";
import {
  getActiveCarBySlug,
  getActiveCars,
} from "@/modules/cars/services/car.service";

import { and, asc, eq } from "drizzle-orm";

import { bookings, cars as carsTable } from "@/db/schema";

import type { CarCategory } from "@/modules/cars/car.types";

import { formatServiceDateTime } from "@/lib/date-time";

import { parseCarFilters } from "@/modules/cars/schemas/car-filters.schema";

async function main() {
  try {
    console.log("\n=== 1. Active cars ===");

    const cars = await findActiveCars();

    console.log("Total active cars:", cars.length);

    console.table(
      cars.map(({ slug, brand, model, dailyRateMinor }) => ({
        slug,
        brand,
        model,
        dailyRateMinor,
      })),
    );

    assert.equal(cars.length, 13);

    console.log("\n=== 2. Existing active car ===");

    const activeCar = await findActiveCarBySlug("toyota-camry-2023-01");

    console.log(activeCar);

    assert.ok(activeCar);
    assert.equal(activeCar.slug, "toyota-camry-2023-01");

    console.log("\n=== 3. Existing inactive car ===");

    const inactiveCar = await findActiveCarBySlug("ford-focus-2020");

    console.log(inactiveCar);

    assert.equal(inactiveCar, null);

    console.log("\n=== 4. Non-existing car ===");

    const missingCar = await findActiveCarBySlug("non-existing-car");

    console.log(missingCar);

    assert.equal(missingCar, null);

    console.log("\n=== 5. Public DTO fields ===");

    assert.equal("id" in activeCar, false);
    assert.equal("isActive" in activeCar, false);
    assert.equal("createdAt" in activeCar, false);
    assert.equal("updatedAt" in activeCar, false);

    console.log("\n=== 6. Car service ===");

    const serviceCars = await getActiveCars();

    assert.deepEqual(serviceCars, cars);

    const serviceCar = await getActiveCarBySlug("toyota-camry-2023-01");

    assert.deepEqual(serviceCar, activeCar);

    const serviceInactiveCar = await getActiveCarBySlug("ford-focus-2020");

    assert.equal(serviceInactiveCar, null);

    const serviceMissingCar = await getActiveCarBySlug("non-existing-car");

    assert.equal(serviceMissingCar, null);

    console.log("Car service checks passed.");

    console.log("\n=== 7. Category filtering ===");

    const expectedCategoryCounts: Record<CarCategory, number> = {
      compact: 4,
      midsize: 3,
      business: 2,
      suv: 2,
      minivan: 2,
    };

    for (const category of Object.keys(
      expectedCategoryCounts,
    ) as CarCategory[]) {
      const filteredCars = await getActiveCars({
        category,
      });

      assert.equal(filteredCars.length, expectedCategoryCounts[category]);

      assert.ok(filteredCars.every((car) => car.category === category));

      assert.deepEqual(
        filteredCars,
        cars.filter((car) => car.category === category),
      );

      console.log(`PASS: ${category} — ${filteredCars.length} cars`);
    }

    console.log("\n=== 8. Rental period filtering ===");

    const [confirmedBooking] = await db
      .select({
        pickupAt: bookings.pickupAt,
        returnAt: bookings.returnAt,
      })
      .from(bookings)
      .innerJoin(carsTable, eq(bookings.carId, carsTable.id))
      .where(
        and(
          eq(carsTable.slug, "toyota-camry-2023-01"),
          eq(bookings.status, "confirmed"),
        ),
      )
      .orderBy(asc(bookings.pickupAt))
      .limit(1);

    assert.ok(confirmedBooking, "Expected confirmed Camry booking");

    const period = {
      pickupAt: confirmedBooking.pickupAt,
      returnAt: confirmedBooking.returnAt,
    };

    const availableCars = await findActiveCars({
      period,
    });

    assert.ok(
      !availableCars.some((car) => car.slug === "toyota-camry-2023-01"),
    );

    assert.ok(
      !availableCars.some((car) => car.slug === "toyota-camry-2023-02"),
    );

    assert.equal(availableCars.length, 11);

    assert.ok(availableCars.some((car) => car.slug === "toyota-corolla-2023"));

    assert.ok(availableCars.some((car) => car.slug === "renault-sandero-2020"));

    console.log("PASS: Rental period filtering");

    console.log("\n=== 9. Combined filtering ===");

    const availableCompactCars = await findActiveCars({
      category: "compact",
      period,
    });

    assert.equal(availableCompactCars.length, 4);

    assert.deepEqual(
      availableCompactCars,
      availableCars.filter((car) => car.category === "compact"),
    );

    console.log("PASS: Category and rental period");

    console.log("\n=== 10. Empty filtered result ===");

    const availableBusinessCars = await findActiveCars({
      category: "business",
      period,
    });

    assert.deepEqual(availableBusinessCars, []);

    console.log("PASS: Empty filtered result");

    console.log("\n=== 11. Inactive cars ===");

    for (const car of availableCars) {
      assert.notEqual(car.slug, "ford-focus-2020");

      assert.notEqual(car.slug, "renault-duster-2021");
    }

    console.log("PASS: Inactive cars are excluded");

    console.log("\n=== 12. Filter pipeline ===");

    const testNow = period.pickupAt.getTime();

    const result = parseCarFilters(
      {
        category: "compact",
        pickup: formatServiceDateTime(period.pickupAt),
        return: formatServiceDateTime(period.returnAt),
      },
      testNow,
    );

    assert.ok(result.success, "Expected valid catalog filters");

    const serviceFilteredCars = await getActiveCars(result.data);

    assert.deepEqual(serviceFilteredCars, availableCompactCars);

    console.log("PASS: Complete filter pipeline");

    console.log("\nAll car query checks passed.");
  } catch (error) {
    console.error("Car query checks failed:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();

    console.log("\nDatabase connection closed.");
  }
}

void main();
