export const formatAmount = (amount: number | string, decimal = true) => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    currencyDisplay: "symbol",
    minimumFractionDigits: decimal ? 2 : 0,
  }).format(Number(amount));
};
