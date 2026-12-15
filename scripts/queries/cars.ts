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
