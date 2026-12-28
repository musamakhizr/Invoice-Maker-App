/** Shows an amount in whole rupees: 17550 becomes "Rs 17,550". */
export function formatRupees(amount: number): string {
  const rounded = Math.round(amount);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+$)/g, ',');
  return `${rounded < 0 ? '-' : ''}Rs ${digits}`;
}

/** A quantity or a price with up to two decimals: 1500.5 becomes "1,500.5". */
export function formatNumber(value: number): string {
  const [whole, decimals] = String(Number(value.toFixed(2))).split('.');
  return whole!.replace(/\B(?=(\d{3})+$)/g, ',') + (decimals ? `.${decimals}` : '');
}

/** For narrow places such as a chart: 17550 becomes "18k". */
export function shortAmount(amount: number): string {
  if (amount < 1000) return String(Math.round(amount));
  const [value, unit] = amount < 999_500 ? [amount / 1000, 'k'] : [amount / 1_000_000, 'm'];
  return `${value < 10 ? Number(value.toFixed(1)) : Math.round(value)}${unit}`;
}
