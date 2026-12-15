import type { cars } from "@/db/schema/cars";

export type Car = typeof cars.$inferSelect;

export type CarCategory = Car["category"];
export type CarTransmission = Car["transmission"];
export type CarFuelType = Car["fuelType"];

export type PublicCarDto = Pick<
  Car,
  | "slug"
  | "brand"
  | "model"
  | "year"
  | "category"
  | "transmission"
  | "fuelType"
  | "seats"
  | "dailyRateMinor"
  | "description"
  | "imageUrl"
>;
