import Link from "next/link";
import { CarFront } from "lucide-react";

import { Container } from "./container";
import { PublicNavigation } from "./public-navigation";

export function Header() {
  return (
    <header className="border-b bg-background">
      <Container className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-x-4 py-3">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-md text-xl font-bold tracking-tight focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CarFront className="size-7 text-primary" aria-hidden="true" />

          <span>Car Rental</span>
        </Link>

        <PublicNavigation />
      </Container>
    </header>
  );
}
