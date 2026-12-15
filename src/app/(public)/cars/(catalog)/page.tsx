import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { Container } from "@/components/shared/container";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { CarGrid } from "@/modules/cars/components/car-grid";
import { getActiveCars } from "@/modules/cars/services/car.service";
import { CarCatalogEmpty } from "@/modules/cars/components/car-catalog-empty";

export const metadata: Metadata = {
  title: "Автомобили",
  description: "Каталог автомобилей для аренды.",
};

export default async function CarsPage() {
  await connection();

  // Temporary delay for testing the loading state.
  // await new Promise((resolve) => setTimeout(resolve, 3000));
  // throw new Error("Temporary error boundary test");

  const cars = await getActiveCars();

  return (
    <Container className="space-y-8 py-8 md:py-12">
      <Breadcrumb aria-label="Хлебные крошки">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Главная</BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <BreadcrumbPage>Автомобили</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Каталог автомобилей
        </h1>

        <p className="max-w-2xl text-muted-foreground">
          Выберите подходящий автомобиль для аренды.
        </p>
      </header>

      <section aria-label="Список автомобилей" className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Автомобилей в каталоге: {cars.length}
        </p>

        {cars.length === 0 ? <CarCatalogEmpty /> : <CarGrid cars={cars} />}
      </section>
    </Container>
  );
}
