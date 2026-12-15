const MINOR_UNITS_PER_BYN = 100;

const moneyFormatter = new Intl.NumberFormat("ru-BY", {
  style: "currency",
  currency: "BYN",
  currencyDisplay: "code",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(amountMinor: number): string {
  return moneyFormatter.format(amountMinor / MINOR_UNITS_PER_BYN);
}
