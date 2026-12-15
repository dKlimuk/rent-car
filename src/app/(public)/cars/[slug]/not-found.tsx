import Link from "next/link";

import { Container } from "@/components/shared/container";

export default function CarNotFound() {
  return (
    <Container className="space-y-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">
        Автомобиль не найден
      </h1>

      <p className="text-muted-foreground">
        Возможно, автомобиль больше не представлен в нашем каталоге.
      </p>

      <Link
        href="/cars"
        className="inline-flex rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover"
      >
        Вернуться в каталог
      </Link>
    </Container>
  );
}
