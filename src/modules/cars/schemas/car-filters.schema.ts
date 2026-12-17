import "server-only";

import { z } from "zod";

import { carCategoryEnum } from "@/db/schema/enums";
import { parseServiceDateTime } from "@/lib/date-time";
import {
  getNewRentalPeriodError,
  MAX_RENTAL_DAYS,
  type RentalPeriodErrorCode,
} from "@/modules/bookings/rental-period";
import { CAR_FILTER_PARAMS } from "@/modules/cars/car-filters.params";
import type {
  CarCatalogFilters,
  CarFilterSearchParams,
} from "@/modules/cars/car-filters.types";

const rentalPeriodErrorMessages: Record<RentalPeriodErrorCode, string> = {
  INVALID_BOOKING_PERIOD:
    "Возврат должен быть позже получения. Выбирайте время с шагом 30 минут.",
  MAX_RENTAL_DURATION_EXCEEDED: `Максимальный период аренды — ${MAX_RENTAL_DAYS} суток.`,
  BOOKING_PERIOD_IN_PAST: "Начало аренды не может находиться в прошлом.",
};

const localDateTimeSchema = z
  .string({
    error: "Укажите одно значение даты и времени.",
  })
  .transform((value, ctx) => {
    const date = parseServiceDateTime(value);

    if (date === null) {
      ctx.issues.push({
        code: "custom",
        message: "Укажите корректную дату и время.",
        input: value,
      });

      return z.NEVER;
    }

    return date;
  });

function createCarFiltersSchema(now: number) {
  return z
    .object({
      [CAR_FILTER_PARAMS.category]: z
        .enum(carCategoryEnum.enumValues, {
          error: "Выберите корректный класс автомобиля.",
        })
        .optional(),

      [CAR_FILTER_PARAMS.pickup]: localDateTimeSchema.optional(),

      [CAR_FILTER_PARAMS.return]: localDateTimeSchema.optional(),
    })
    .transform((values, ctx): CarCatalogFilters => {
      const { category, pickup: pickupAt, return: returnAt } = values;

      const filters: CarCatalogFilters = {};

      if (category !== undefined) {
        filters.category = category;
      }

      if (pickupAt === undefined && returnAt === undefined) {
        return filters;
      }

      if (pickupAt === undefined || returnAt === undefined) {
        ctx.issues.push({
          code: "custom",
          path: [
            pickupAt === undefined
              ? CAR_FILTER_PARAMS.pickup
              : CAR_FILTER_PARAMS.return,
          ],
          message: "Укажите дату и время получения и возврата.",
          input: values,
        });

        return z.NEVER;
      }

      const period = {
        pickupAt,
        returnAt,
      };

      const error = getNewRentalPeriodError(period, now);

      if (error !== null) {
        ctx.issues.push({
          code: "custom",
          path:
            error === "BOOKING_PERIOD_IN_PAST"
              ? [CAR_FILTER_PARAMS.pickup]
              : [],
          message: rentalPeriodErrorMessages[error],
          input: values,
        });

        return z.NEVER;
      }

      filters.period = period;

      return filters;
    });
}

export function parseCarFilters(
  params: CarFilterSearchParams,
  now: number = Date.now(),
) {
  return createCarFiltersSchema(now).safeParse(params);
}
