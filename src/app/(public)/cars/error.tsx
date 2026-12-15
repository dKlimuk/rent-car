"use client";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function CarsError() {
  return (
    <Container className="space-y-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">
        Не удалось загрузить данные
      </h1>

      <p className="text-muted-foreground">
        Произошла техническая ошибка. Попробуйте обновить страницу.
      </p>

      <Button type="button" onClick={() => window.location.reload()}>
        Повторить попытку
      </Button>
    </Container>
  );
}
