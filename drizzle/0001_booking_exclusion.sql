CREATE EXTENSION IF NOT EXISTS btree_gist;

--> statement-breakpoint

ALTER TABLE "bookings"
ADD CONSTRAINT "bookings_no_confirmed_overlap"
EXCLUDE USING gist (
    "car_id" WITH =,
    tstzrange(
        "pickup_at",
        (("return_at" AT TIME ZONE 'UTC') + interval '60 minutes')
            AT TIME ZONE 'UTC',
        '[)'
    ) WITH &&
)
WHERE ("status" = 'confirmed');