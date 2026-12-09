CREATE TYPE "public"."booking_status" AS ENUM('pending', 'confirmed', 'rejected', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."car_category" AS ENUM('compact', 'midsize', 'business', 'suv', 'minivan');--> statement-breakpoint
CREATE TYPE "public"."car_fuel_type" AS ENUM('petrol', 'diesel', 'hybrid', 'electric', 'lpg');--> statement-breakpoint
CREATE TYPE "public"."car_transmission" AS ENUM('manual', 'automatic');--> statement-breakpoint
CREATE TABLE "cars" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "cars_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"brand" text NOT NULL,
	"model" text NOT NULL,
	"year" smallint NOT NULL,
	"category" "car_category" NOT NULL,
	"transmission" "car_transmission" NOT NULL,
	"fuel_type" "car_fuel_type" NOT NULL,
	"seats" smallint NOT NULL,
	"daily_rate_minor" integer NOT NULL,
	"description" text NOT NULL,
	"image_url" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cars_slug_unique" UNIQUE("slug"),
	CONSTRAINT "cars_year_check" CHECK ("cars"."year" >= 1886),
	CONSTRAINT "cars_seats_check" CHECK ("cars"."seats" > 0),
	CONSTRAINT "cars_daily_rate_minor_check" CHECK ("cars"."daily_rate_minor" > 0)
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "bookings_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"car_id" integer NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_email" text,
	"customer_comment" text,
	"pickup_at" timestamp with time zone NOT NULL,
	"return_at" timestamp with time zone NOT NULL,
	"daily_rate_minor" integer NOT NULL,
	"rental_days" integer NOT NULL,
	"total_price_minor" bigint NOT NULL,
	"status" "booking_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_period_check" CHECK ("bookings"."return_at" > "bookings"."pickup_at"),
	CONSTRAINT "bookings_daily_rate_minor_check" CHECK ("bookings"."daily_rate_minor" > 0),
	CONSTRAINT "bookings_rental_days_check" CHECK ("bookings"."rental_days" > 0),
	CONSTRAINT "bookings_duration_check" CHECK ("bookings"."rental_days" = ceil(
        extract(epoch from ("bookings"."return_at" - "bookings"."pickup_at")) / 86400
      )),
	CONSTRAINT "bookings_total_price_minor_check" CHECK ("bookings"."total_price_minor" = "bookings"."daily_rate_minor"::bigint * "bookings"."rental_days")
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_car_id_cars_id_fk" FOREIGN KEY ("car_id") REFERENCES "public"."cars"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bookings_car_id_idx" ON "bookings" USING btree ("car_id");--> statement-breakpoint
CREATE INDEX "bookings_created_at_idx" ON "bookings" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "bookings_status_created_at_idx" ON "bookings" USING btree ("status","created_at");