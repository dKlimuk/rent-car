import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { cars } from "@/db/schema";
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

export async function findActiveCars(): Promise<PublicCarDto[]> {
  return db
    .select(publicCarSelection)
    .from(cars)
    .where(eq(cars.isActive, true))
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
