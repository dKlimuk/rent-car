import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { carCategoryEnum, carFuelTypeEnum, carTransmissionEnum } from "./enums";

export const cars = pgTable(
  "cars",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

    slug: text("slug").notNull().unique(),

    brand: text("brand").notNull(),

    model: text("model").notNull(),

    year: smallint("year").notNull(),

    category: carCategoryEnum("category").notNull(),

    transmission: carTransmissionEnum("transmission").notNull(),

    fuelType: carFuelTypeEnum("fuel_type").notNull(),

    seats: smallint("seats").notNull(),

    dailyRateMinor: integer("daily_rate_minor").notNull(),

    description: text("description").notNull(),

    imageUrl: text("image_url").notNull(),

    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("cars_year_check", sql`${table.year} >= 1886`),

    check("cars_seats_check", sql`${table.seats} > 0`),

    check("cars_daily_rate_minor_check", sql`${table.dailyRateMinor} > 0`),
  ],
);
