import type { Metadata } from "next";

import { Container } from "@/components/shared/container";

export const metadata: Metadata = {
  title: "Автомобили",
};

export default function CarsPage() {
  return (
    <Container className="py-12">
      <h1 className="text-3xl font-bold tracking-tight">Каталог автомобилей</h1>

      <p className="mt-4 text-muted-foreground">
        Выберите подходящий автомобиль для аренды.
      </p>
    </Container>
  );
}
