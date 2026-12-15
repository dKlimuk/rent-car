import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function CarCardSkeleton() {
  return (
    <Card className="h-full pt-0" aria-hidden="true">
      <Skeleton className="aspect-video w-full rounded-none" />

      <CardHeader>
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3"
            >
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-1/4" />
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter className="mt-auto flex-col items-stretch gap-4 border-t">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-11 w-full" />
      </CardFooter>
    </Card>
  );
}
