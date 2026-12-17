import type { CarFilterValues } from "@/modules/cars/car-filters.types";

export const CAR_FILTER_PARAMS = {
  category: "category",
  pickup: "pickup",
  return: "return",
} as const;

export const DEFAULT_CAR_FILTER_VALUES: Readonly<CarFilterValues> = {
  category: "",
  pickup: "",
  return: "",
};

export function buildCarFiltersUrl(values: CarFilterValues): string {
  const params = new URLSearchParams();

  if (values.category !== "") {
    params.set(CAR_FILTER_PARAMS.category, values.category);
  }

  if (values.pickup !== "") {
    params.set(CAR_FILTER_PARAMS.pickup, values.pickup);
  }

  if (values.return !== "") {
    params.set(CAR_FILTER_PARAMS.return, values.return);
  }

  const query = params.toString();

  return query ? `/cars?${query}` : "/cars";
}
