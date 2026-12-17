import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { cars } from "@/db/schema";
import { buildCarAvailabilityCondition } from "@/modules/bookings/availability";
import type { CarCatalogFilters } from "@/modules/cars/car-filters.types";
import type { PublicCarDto } from "@/modules/cars/car.types";

const publicCarSelection = {
  slug: cars.slug,
  brand: cars.brand,
  model: cars.model,
  year: cars.year,
  category: cars.category,
  transmission: cars.transmission,
  fuelType: cars.fuelType,
  seats: cars.seats,
  dailyRateMinor: cars.dailyRateMinor,
  description: cars.description,
  imageUrl: cars.imageUrl,
};

export async function findActiveCars(
  filters: CarCatalogFilters = {},
): Promise<PublicCarDto[]> {
  const { category, period } = filters;

  return db
    .select(publicCarSelection)
    .from(cars)
    .where(
      and(
        eq(cars.isActive, true),

        category !== undefined ? eq(cars.category, category) : undefined,

        period !== undefined
          ? buildCarAvailabilityCondition(db, cars.id, period)
          : undefined,
      ),
    )
    .orderBy(asc(cars.dailyRateMinor), asc(cars.slug));
}

export async function findActiveCarBySlug(
  slug: string,
): Promise<PublicCarDto | null> {
  const [car] = await db
    .select(publicCarSelection)
    .from(cars)
    .where(and(eq(cars.slug, slug), eq(cars.isActive, true)))
    .limit(1);

  return car ?? null;
}
