import "dotenv/config";
// Скрипт запускается отдельно от Next.js, поэтому загружаем .env здесь.
// Модуль @/db читает process.env.DATABASE_URL уже при импорте.

import { sql } from "drizzle-orm";

import { db } from "@/db";

async function main() {
  try {
    const result = await db.execute(sql`
      SELECT
        current_database() AS database,
        current_user AS username,
        current_setting('server_version') AS version,
        current_setting('TimeZone') AS timezone,
        1 AS connection_test
    `);

    console.log("Database connection successful");
    console.table(result.rows);

    console.log("Cars query:");

    console.log(db.query.cars.findMany({ limit: 1 }).toSQL());

    console.log("Bookings query:");

    console.log(db.query.bookings.findMany({ limit: 1 }).toSQL());
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void main();
