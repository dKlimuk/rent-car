import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { Container } from "@/components/shared/container";
import { getActiveCarBySlug } from "@/modules/cars/services/car.service";

type CarPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function CarPage({ params }: CarPageProps) {
  await connection();

  const { slug } = await params;

  const car = await getActiveCarBySlug(slug);

  if (!car) {
    notFound();
  }

  return (
    <Container className="space-y-8 py-12">
      <Link
        href="/cars"
        className="text-sm font-medium text-primary hover:underline"
      >
        Вернуться в каталог
      </Link>

      <header className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">
          {car.brand} {car.model}
        </h1>

        <p className="text-muted-foreground">{car.description}</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Характеристики</h2>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted-foreground">Год выпуска</dt>
            <dd className="font-medium">{car.year}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">Класс</dt>
            <dd className="font-medium">{car.category}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">Коробка передач</dt>
            <dd className="font-medium">{car.transmission}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">Тип топлива</dt>
            <dd className="font-medium">{car.fuelType}</dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">Количество мест</dt>
            <dd className="font-medium">{car.seats}</dd>
          </div>
        </dl>
      </section>

      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-xl font-semibold">Стоимость аренды</h2>

        <p className="text-2xl font-bold">
          {(car.dailyRateMinor / 100).toFixed(2)} BYN / сутки
        </p>

        <Link
          href={`/booking?vehicle=${encodeURIComponent(car.slug)}`}
          className="inline-flex rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover"
        >
          Забронировать автомобиль
        </Link>
      </section>
    </Container>
  );
}
