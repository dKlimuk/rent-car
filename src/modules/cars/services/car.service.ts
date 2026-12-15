import "server-only";

import type { PublicCarDto } from "@/modules/cars/car.types";
import {
  findActiveCars,
  findActiveCarBySlug,
} from "@/modules/cars/data/car.queries";

export async function getActiveCars(): Promise<PublicCarDto[]> {
  return findActiveCars();
}

export async function getActiveCarBySlug(
  slug: string,
): Promise<PublicCarDto | null> {
  return findActiveCarBySlug(slug);
}
