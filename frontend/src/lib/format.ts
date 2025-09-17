export const money = (cents: number) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(cents / 100);
