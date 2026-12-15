import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { Container } from "@/components/shared/container";
import { getActiveCars } from "@/modules/cars/services/car.service";

export const metadata: Metadata = {
  title: "Автомобили",
};

export default async function CarsPage() {
  await connection(); // avoids page prerendering and waits for real user's request; data is dynamic, so we need to fetch it on every request

  const cars = await getActiveCars();

  return (
    <Container className="space-y-8 py-12">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">
          Каталог автомобилей
        </h1>

        <p className="text-muted-foreground">
          Выберите подходящий автомобиль для аренды.
        </p>
      </header>

      {cars.length === 0 ? (
        <p className="text-muted-foreground">
          В настоящее время в каталоге нет автомобилей.
        </p>
      ) : (
        <section aria-label="Список автомобилей" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Автомобилей в каталоге: {cars.length}
          </p>

          <ul className="space-y-4">
            {cars.map((car) => (
              <li key={car.slug} className="space-y-2 rounded-lg border p-4">
                <h2 className="text-xl font-semibold">
                  <Link
                    href={`/cars/${car.slug}`}
                    className="hover:text-primary"
                  >
                    {car.brand} {car.model}
                  </Link>
                </h2>

                <p className="text-sm text-muted-foreground">
                  {car.year} · {car.category}
                </p>

                <p className="font-medium">
                  {(car.dailyRateMinor / 100).toFixed(2)} BYN / сутки
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
