import Link from "next/link";
import { CarFront } from "lucide-react";

import { Container } from "./container";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <Container className="py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md text-lg font-semibold focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CarFront className="size-5 text-primary" aria-hidden="true" />

              <span>Car Rental</span>
            </Link>

            <p className="text-sm text-muted-foreground">
              Сервис аренды автомобилей.
            </p>
          </div>

          <p className="text-sm text-muted-foreground">
            Учебный Fullstack-проект.
          </p>
        </div>
      </Container>
    </footer>
  );
}
