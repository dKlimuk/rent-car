import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";
import { CarCardSkeleton } from "@/modules/cars/components/car-card-skeleton";

const SKELETON_COUNT = 6;

export default function CarsLoading() {
  return (
    <Container className="space-y-8 py-8 md:py-12">
      <p role="status" className="sr-only">
        Загрузка каталога автомобилей
      </p>

      <div className="space-y-8" aria-hidden="true">
        <Skeleton className="h-5 w-48" />

        <div className="space-y-3">
          <Skeleton className="h-9 w-full max-w-96 md:h-10" />

          <Skeleton className="h-6 w-full max-w-lg" />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-5 w-56" />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <CarCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}
