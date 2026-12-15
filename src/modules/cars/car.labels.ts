import type {
  CarCategory,
  CarTransmission,
  CarFuelType,
} from "@/modules/cars/car.types";

export const CAR_CATEGORY_LABELS: Record<CarCategory, string> = {
  compact: "Компакт",
  midsize: "Средний класс",
  business: "Бизнес-класс",
  suv: "Внедорожник",
  minivan: "Минивэн",
};

export const CAR_TRANSMISSION_LABELS: Record<CarTransmission, string> = {
  manual: "Механика",
  automatic: "Автомат",
};

export const CAR_FUEL_TYPE_LABELS: Record<CarFuelType, string> = {
  petrol: "Бензин",
  diesel: "Дизель",
  hybrid: "Гибрид",
  electric: "Электро",
  lpg: "Газ (LPG)",
};
