import assert from "node:assert/strict";

import { parseCarFilters } from "@/modules/cars/schemas/car-filters.schema";
import type { CarFilterSearchParams } from "@/modules/cars/car-filters.types";

const now = new Date("2030-01-01T07:00:00Z").getTime();

const pickup = "2030-01-01T10:00";
const returnAt = "2030-01-03T10:00";

function expectValid(name: string, params: CarFilterSearchParams) {
  const result = parseCarFilters(params, now);

  assert.ok(result.success, name);

  console.log(`PASS: ${name}`);

  return result.data;
}

function expectInvalid(name: string, params: CarFilterSearchParams) {
  const result = parseCarFilters(params, now);

  assert.equal(result.success, false, name);

  console.log(`PASS: ${name}`);
}

// Valid filters

assert.deepEqual(expectValid("No filters", {}), {});

assert.deepEqual(
  expectValid("Category only", {
    category: "suv",
  }),
  {
    category: "suv",
  },
);

assert.deepEqual(
  expectValid("Period only", {
    pickup,
    return: returnAt,
  }),
  {
    period: {
      pickupAt: new Date("2030-01-01T07:00:00Z"),
      returnAt: new Date("2030-01-03T07:00:00Z"),
    },
  },
);

assert.deepEqual(
  expectValid("Category and period", {
    category: "suv",
    pickup,
    return: returnAt,
  }),
  {
    category: "suv",
    period: {
      pickupAt: new Date("2030-01-01T07:00:00Z"),
      returnAt: new Date("2030-01-03T07:00:00Z"),
    },
  },
);

// Unknown parameters

assert.deepEqual(
  expectValid("Unknown parameter is ignored", {
    category: "suv",
    foo: "bar",
  }),
  {
    category: "suv",
  },
);

// Invalid category

expectInvalid("Unknown category", {
  category: "unknown",
});

expectInvalid("Empty category", {
  category: "",
});

expectInvalid("Repeated category", {
  category: ["suv", "compact"],
});

// Incomplete period

expectInvalid("Missing return", {
  pickup,
});

expectInvalid("Missing pickup", {
  return: returnAt,
});

expectInvalid("Empty pickup", {
  pickup: "",
  return: returnAt,
});

expectInvalid("Empty return", {
  pickup,
  return: "",
});

// Repeated period parameters

expectInvalid("Repeated pickup", {
  pickup: [pickup, pickup],
  return: returnAt,
});

expectInvalid("Repeated return", {
  pickup,
  return: [returnAt, returnAt],
});

// Invalid calendar values

expectInvalid("Invalid calendar date", {
  pickup: "2030-02-30T10:00",
  return: returnAt,
});

expectInvalid("Explicit timezone is not accepted", {
  pickup: "2030-01-01T10:00Z",
  return: returnAt,
});

// Invalid period

expectInvalid("Pickup in the past", {
  pickup: "2030-01-01T09:30",
  return: returnAt,
});

expectInvalid("Zero duration", {
  pickup,
  return: pickup,
});

expectInvalid("Return before pickup", {
  pickup,
  return: "2030-01-01T09:30",
});

// Invalid time step

expectInvalid("Invalid pickup time step", {
  pickup: "2030-01-01T10:15",
  return: returnAt,
});

expectInvalid("Invalid return time step", {
  pickup,
  return: "2030-01-03T10:15",
});

// Duration boundaries

expectValid("Minimum selectable period", {
  pickup,
  return: "2030-01-01T10:30",
});

expectValid("Exactly 45 days", {
  pickup,
  return: "2030-02-15T10:00",
});

expectInvalid("45 days and 30 minutes", {
  pickup,
  return: "2030-02-15T10:30",
});

console.log("\nAll car filter validation checks passed.");
