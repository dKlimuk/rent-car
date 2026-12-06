import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 py-12">
      <header className="space-y-3">
        <p className="text-sm font-medium text-primary">Car Rental</p>

        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          UI Components
        </h1>

        <p className="max-w-2xl text-muted-foreground">
          A small demonstration of shadcn/ui components used in our project.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>Different button variants.</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Button type="button">Primary</Button>
            <Button type="button" variant="outline">
              Outline
            </Button>
            <Button type="button" variant="secondary">
              Secondary
            </Button>
            <Button type="button" variant="destructive">
              Destructive
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>
              Example of a customer contact field.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2">
            <label htmlFor="customer-phone" className="text-sm font-medium">
              Phone number
            </label>

            <Input
              id="customer-phone"
              type="tel"
              placeholder="+375 XX XXX XX XX"
            />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Car information</CardTitle>
            <CardDescription>
              Example of a future car information block.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Vehicle</p>
              <p className="font-medium">Loaded from database</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Daily rate</p>
              <p className="font-medium">Loaded from database</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Availability</p>
              <p className="font-medium">Checked by server</p>
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="button" disabled>
              Booking coming soon
            </Button>
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
