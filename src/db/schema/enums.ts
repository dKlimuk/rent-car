import { pgEnum } from "drizzle-orm/pg-core";

export const carCategoryEnum = pgEnum("car_category", [
  "compact",
  "midsize",
  "business",
  "suv",
  "minivan",
]);

export const carTransmissionEnum = pgEnum("car_transmission", [
  "manual",
  "automatic",
]);

export const carFuelTypeEnum = pgEnum("car_fuel_type", [
  "petrol",
  "diesel",
  "hybrid",
  "electric",
  "lpg",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "rejected",
  "cancelled",
]);
