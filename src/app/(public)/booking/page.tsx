import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Бронирование",
};

export default function BookingPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">
        Бронирование автомобиля
      </h1>

      <p className="mt-4 text-muted-foreground">
        Выберите автомобиль и период аренды.
      </p>
    </section>
  );
}
