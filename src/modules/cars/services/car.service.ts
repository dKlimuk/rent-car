import "server-only";

import type { CarCatalogFilters } from "@/modules/cars/car-filters.types";
import type { PublicCarDto } from "@/modules/cars/car.types";
import {
  findActiveCars,
  findActiveCarBySlug,
} from "@/modules/cars/data/car.queries";

export async function getActiveCars(
  filters: CarCatalogFilters = {},
): Promise<PublicCarDto[]> {
  return findActiveCars(filters);
}

export async function getActiveCarBySlug(
  slug: string,
): Promise<PublicCarDto | null> {
  return findActiveCarBySlug(slug);
}
