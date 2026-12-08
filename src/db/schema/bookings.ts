import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { cars } from "./cars";
import { bookingStatusEnum } from "./enums";

export const bookings = pgTable(
  "bookings",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

    carId: integer("car_id")
      .notNull()
      .references(() => cars.id, {
        onDelete: "restrict",
      }),

    customerName: text("customer_name").notNull(),

    customerPhone: text("customer_phone").notNull(),

    customerEmail: text("customer_email"),

    customerComment: text("customer_comment"),

    pickupAt: timestamp("pickup_at", {
      withTimezone: true,
    }).notNull(),

    returnAt: timestamp("return_at", {
      withTimezone: true,
    }).notNull(),

    dailyRateMinor: integer("daily_rate_minor").notNull(),

    rentalDays: integer("rental_days").notNull(),

    totalPriceMinor: bigint("total_price_minor", {
      mode: "bigint",
    }).notNull(),

    status: bookingStatusEnum("status").notNull().default("pending"),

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
    check("bookings_period_check", sql`${table.returnAt} > ${table.pickupAt}`),

    check("bookings_daily_rate_minor_check", sql`${table.dailyRateMinor} > 0`),

    check("bookings_rental_days_check", sql`${table.rentalDays} > 0`),

    check(
      "bookings_duration_check",
      sql`${table.rentalDays} = ceil(
        extract(epoch from (${table.returnAt} - ${table.pickupAt})) / 86400
      )`,
    ),

    check(
      "bookings_total_price_minor_check",
      sql`${table.totalPriceMinor} = ${table.dailyRateMinor}::bigint * ${table.rentalDays}`,
    ),

    index("bookings_car_id_idx").on(table.carId),

    index("bookings_created_at_idx").on(table.createdAt),

    index("bookings_status_created_at_idx").on(table.status, table.createdAt),
  ],
);
