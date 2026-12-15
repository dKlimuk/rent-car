import Link from "next/link";
import { ArrowRight, Fuel, Settings2, Users } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/format-money";
import {
  CAR_CATEGORY_LABELS,
  CAR_FUEL_TYPE_LABELS,
  CAR_TRANSMISSION_LABELS,
} from "@/modules/cars/car.labels";
import type { PublicCarDto } from "@/modules/cars/car.types";

import { CarImage } from "./car-image";

const CAR_CARD_IMAGE_SIZES =
  "(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

type CarCardProps = {
  car: PublicCarDto;
};

export function CarCard({ car }: CarCardProps) {
  const carName = `${car.brand} ${car.model}`;

  return (
    <Card className="h-full pt-0">
      <CarImage src={car.imageUrl} alt={carName} sizes={CAR_CARD_IMAGE_SIZES} />

      <CardHeader>
        <h2 className="text-xl font-semibold tracking-tight wrap-anywhere">
          {carName}
        </h2>

        <CardDescription>
          {CAR_CATEGORY_LABELS[car.category]} · {car.year} г.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Settings2 className="size-4 shrink-0" aria-hidden="true" />
              Коробка передач
            </dt>

            <dd className="text-right font-medium">
              {CAR_TRANSMISSION_LABELS[car.transmission]}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Fuel className="size-4 shrink-0" aria-hidden="true" />
              Тип топлива
            </dt>

            <dd className="text-right font-medium">
              {CAR_FUEL_TYPE_LABELS[car.fuelType]}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4 shrink-0" aria-hidden="true" />
              Количество мест
            </dt>

            <dd className="font-medium">{car.seats}</dd>
          </div>
        </dl>
      </CardContent>

      <CardFooter className="mt-auto flex-col items-stretch gap-4 border-t">
        <div className="flex flex-wrap items-baseline gap-1">
          <span className="text-2xl font-bold tracking-tight">
            {formatMoney(car.dailyRateMinor)}
          </span>

          <span className="text-sm text-muted-foreground">/ сутки</span>
        </div>

        <Link
          href={`/cars/${car.slug}`}
          aria-label={`Подробнее об автомобиле ${carName}`}
          className={buttonVariants({
            size: "lg",
            className:
              "min-h-11 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          })}
        >
          Подробнее
          <ArrowRight
            className="size-4"
            data-icon="inline-end"
            aria-hidden="true"
          />
        </Link>
      </CardFooter>
    </Card>
  );
}
