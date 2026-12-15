import { CarFront } from "lucide-react";

export function CarCatalogEmpty() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-12 text-center md:py-16">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <CarFront className="size-7 text-muted-foreground" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Автомобилей пока нет</h2>

        <p className="max-w-md text-sm text-muted-foreground">
          В настоящее время в каталоге нет автомобилей. Попробуйте зайти позже.
        </p>
      </div>
    </div>
  );
}
