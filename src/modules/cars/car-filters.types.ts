import type { RentalPeriod } from "@/modules/bookings/rental-period.types";
import type { CarCategory } from "@/modules/cars/car.types";

export type CarFilterSearchParams = {
  [key: string]: string | string[] | undefined;
  category?: string | string[];
  pickup?: string | string[];
  return?: string | string[];
};

export type CarFilterValues = {
  category: CarCategory | "";
  pickup: string;
  return: string;
};

export type CarCatalogFilters = {
  category?: CarCategory;
  period?: RentalPeriod;
};
