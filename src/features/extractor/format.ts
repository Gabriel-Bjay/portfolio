/** 1224 -> "1,224.00". Fixed locale so notes read the same on every machine and in tests. */
export function formatAmount(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Amount with its currency code when known: "GBP 1,224.00". */
export function formatMoney(n: number | null, currency: string | null): string {
  if (n === null) return "";
  return currency ? `${currency} ${formatAmount(n)}` : formatAmount(n);
}

/** True for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Reads what a person typed in a number field. "" is null; text that is not a number is NaN. */
export function parseAmountInput(value: string): number | null {
  const cleaned = value.replace(/[\s,£$€]/g, "");
  if (cleaned === "") return null;
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}
