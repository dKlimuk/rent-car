import type { bookings } from "@/db/schema";

import { carSeedData } from "./cars";

type NewBooking = typeof bookings.$inferInsert;

type BookingStatus = NonNullable<NewBooking["status"]>;

type BookingSeed = Omit<NewBooking, "carId"> & {
  carSlug: string;
};

type BookingScenario = [
  carSlug: string,
  status: BookingStatus,
  pickupDay: number,
  pickupHour: number,
  durationHours: number,
  snapshotRateMinor?: number,
];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const scenarios: BookingScenario[] = [
  // Confirmed: 12 bookings
  ["toyota-camry-2023-01", "confirmed", 3, 9, 24],
  ["toyota-camry-2023-01", "confirmed", 4, 10, 6],
  ["toyota-camry-2023-02", "confirmed", 3, 9, 24],

  ["volkswagen-polo-2021", "confirmed", -20, 9, 25, 7000],
  ["volkswagen-polo-2021", "confirmed", 2, 9, 6],

  ["kia-rio-2022", "confirmed", 6, 9, 48],
  ["toyota-corolla-2023", "confirmed", -12, 10, 72],
  ["skoda-octavia-2022", "confirmed", 8, 9, 25],

  ["hyundai-tucson-2023", "confirmed", 10, 9, 45 * 24],

  ["toyota-rav4-2024", "confirmed", -8, 9, 24],
  ["volkswagen-touran-2022", "confirmed", 14, 10, 72],
  ["ford-focus-2020", "confirmed", -25, 9, 24],

  // Pending: 10 bookings
  ["toyota-camry-2023-01", "pending", 3, 10, 8],
  ["toyota-camry-2023-01", "pending", 7, 9, 24],
  ["toyota-camry-2023-01", "pending", 7, 9, 24],

  ["volkswagen-polo-2021", "pending", 4, 9, 8],
  ["kia-rio-2022", "pending", 10, 10, 25],
  ["renault-sandero-2020", "pending", 5, 9.5, 24],
  ["toyota-corolla-2023", "pending", 3, 9, 48],
  ["hyundai-elantra-2023", "pending", 6, 10, 6],
  ["toyota-rav4-2024", "pending", 12, 9, 72],
  ["volkswagen-transporter-2023", "pending", 2, 9, 24],

  // Rejected: 4 bookings
  ["toyota-camry-2023-02", "rejected", 3, 9, 24],
  ["renault-sandero-2020", "rejected", -15, 9, 24],
  ["skoda-octavia-2022", "rejected", 12, 9, 48],
  ["hyundai-elantra-2023", "rejected", 9, 10, 24],

  // Cancelled: 4 bookings
  ["kia-rio-2022", "cancelled", 6, 9, 48],
  ["volkswagen-polo-2021", "cancelled", -5, 9, 24],
  ["volkswagen-touran-2022", "cancelled", 18, 9, 48],
  ["volkswagen-transporter-2023", "cancelled", 6, 9, 24],
];

const firstNames = ["Алексей", "Мария", "Дмитрий", "Анна", "Максим", "Елена"];

const lastNames = [
  "Коваленко",
  "Бондаренко",
  "Шевченко",
  "Ткаченко",
  "Петренко",
];

const comments = [
  "Планируется семейная поездка.",
  "Автомобиль необходим для деловой поездки.",
  "Предпочтительно получение утром.",
  "Просьба уточнить условия аренды.",
];

export function getSeedBaseDate(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Minsk",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const { year, month, day } = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  // Minsk uses UTC+03:00 for our contemporary seed dates.
  return new Date(`${year}-${month}-${day}T00:00:00+03:00`);
}

export function createBookingSeedData(baseDate = getSeedBaseDate()) {
  return scenarios.map((scenario, index) => {
    const [
      carSlug,
      status,
      pickupDay,
      pickupHour,
      durationHours,
      snapshotRateMinor,
    ] = scenario;

    const car = carSeedData.find((item) => item.slug === carSlug);

    if (!car) {
      throw new Error(`Unknown seed car: ${carSlug}`);
    }

    const pickupAt = new Date(
      baseDate.getTime() + pickupDay * DAY_MS + pickupHour * HOUR_MS,
    );

    const returnAt = new Date(pickupAt.getTime() + durationHours * HOUR_MS);

    const rentalDays = Math.ceil(
      (returnAt.getTime() - pickupAt.getTime()) / DAY_MS,
    );

    const dailyRateMinor = snapshotRateMinor ?? car.dailyRateMinor;

    const totalPriceMinor = BigInt(dailyRateMinor) * BigInt(rentalDays);

    const referenceTime = Math.min(pickupAt.getTime(), baseDate.getTime());

    const createdAt = new Date(referenceTime - (7 + (index % 5)) * DAY_MS);

    const updatedAt =
      status === "pending" ? createdAt : new Date(referenceTime - DAY_MS);

    const customerNumber = String(index + 1).padStart(2, "0");

    const firstName = firstNames[index % firstNames.length];

    const lastName = lastNames[Math.floor(index / firstNames.length)];

    return {
      carSlug,
      customerName: `${firstName} ${lastName}`,
      customerPhone: `+37500${String(index + 1).padStart(7, "0")}`,
      customerEmail:
        index % 4 === 0 ? null : `customer-${customerNumber}@example.invalid`,
      customerComment:
        index % 3 === 0 ? comments[index % comments.length] : null,
      pickupAt,
      returnAt,
      dailyRateMinor,
      rentalDays,
      totalPriceMinor,
      status,
      createdAt,
      updatedAt,
    } satisfies BookingSeed;
  });
}
