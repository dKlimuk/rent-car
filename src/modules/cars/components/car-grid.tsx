import type { PublicCarDto } from "@/modules/cars/car.types";

import { CarCard } from "./car-card";

type CarGridProps = {
  cars: PublicCarDto[];
};

export function CarGrid({ cars }: CarGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cars.map((car) => (
        <li key={car.slug} className="min-w-0">
          <CarCard car={car} />
        </li>
      ))}
    </ul>
  );
}
