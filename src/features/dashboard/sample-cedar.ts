// Seeded generator for the second demo data set: "Cedar & Co. Home Goods", a FICTIONAL US home
// goods shop selling online, through wholesale and from one store. Same rules as sample.ts:
// plain arithmetic only, so the same seed gives identical output in every browser and in Node.
import Papa from "papaparse";
import {
  BLACK_FRIDAY_DAY,
  DEFAULT_SEED,
  gaussian,
  isoDate,
  mulberry32,
  pickWeighted,
  SAMPLE_FIRST_DAY,
  SAMPLE_LAST_DAY,
} from "./sample";
import type { RawTable } from "./types";
import { ymdFromDay } from "./values";

export const CEDAR_HEADERS = [
  "Date",
  "Order ID",
  "Product",
  "Category",
  "Region",
  "Channel",
  "Customer",
  "Quantity",
  "Amount (USD)",
] as const;

interface Product {
  name: string;
  category: string;
  /** Price in cents, so amounts stay exact. */
  cents: number;
  weight: number;
}

const PRODUCTS: readonly Product[] = [
  { name: "Linen Duvet Set", category: "Bedding", cents: 14900, weight: 6 },
  { name: "Cotton Sheet Set", category: "Bedding", cents: 8900, weight: 8 },
  { name: "Linen Pillowcase Pair", category: "Bedding", cents: 3800, weight: 7 },
  { name: "Ceramic Table Lamp", category: "Lighting", cents: 6800, weight: 6 },
  { name: "Glass Pendant Light", category: "Lighting", cents: 12900, weight: 2 },
  { name: "Wool Throw Blanket", category: "Decor", cents: 7900, weight: 6 },
  { name: "Stoneware Vase", category: "Decor", cents: 3800, weight: 7 },
  { name: "Scented Soy Candle", category: "Decor", cents: 2400, weight: 12 },
  { name: "Linen Cushion Cover", category: "Decor", cents: 3200, weight: 9 },
  { name: "Woven Storage Basket", category: "Decor", cents: 4200, weight: 5 },
  { name: "Waffle Bath Towel Set", category: "Bath", cents: 5400, weight: 7 },
  { name: "Cotton Bath Mat", category: "Bath", cents: 2900, weight: 6 },
];

const REGIONS = ["Northeast", "Midwest", "South", "West"] as const;
const REGION_WEIGHTS = [28, 18, 30, 24] as const;
const STORE_REGION = "Austin store";

// Monday … Sunday. Fridays are the busiest day, which the insights pick up.
const WEEKDAY_FACTOR = [0.85, 0.9, 0.95, 1.0, 1.35, 1.15, 0.8] as const;

function dayMultiplier(day: number): number {
  const { month, date } = ymdFromDay(day);
  const weekday = (((day + 3) % 7) + 7) % 7;
  let m = WEEKDAY_FACTOR[weekday];
  if (month === 11 && day > BLACK_FRIDAY_DAY - 7) m *= 1.25; // run-up to Black Friday
  if (day === BLACK_FRIDAY_DAY) m *= 3.5;
  if (day === BLACK_FRIDAY_DAY + 3) m *= 2; // Cyber Monday
  if (month === 12 && date <= 20) m *= 1.4; // holiday gifting
  if (month === 1 && date <= 20) m *= 0.8;
  if (month === 5 && date >= 1 && date <= 11) m *= 1.2; // Mother's Day
  return m;
}

/** Rows of strings in CEDAR_HEADERS order, oldest first. Same seed → identical output. */
export function generateCedarRows(seed: number = DEFAULT_SEED): string[][] {
  const rng = mulberry32(seed ^ 0x5eed);
  const rows: string[][] = [];
  const span = SAMPLE_LAST_DAY - SAMPLE_FIRST_DAY;
  const customers: string[] = [];
  let orderNumber = 4000;

  for (let day = SAMPLE_FIRST_DAY; day <= SAMPLE_LAST_DAY; day++) {
    const t = (day - SAMPLE_FIRST_DAY) / span;
    const blackFriday = day === BLACK_FRIDAY_DAY || day === BLACK_FRIDAY_DAY + 3;
    const expected = (12 + 8 * t) * dayMultiplier(day) * (1 + 0.12 * gaussian(rng));
    const orders = Math.max(2, Math.round(expected));

    for (let i = 0; i < orders; i++) {
      const product = pickWeighted(
        rng,
        PRODUCTS,
        PRODUCTS.map((p) => p.weight),
      );
      const channel = pickWeighted(rng, ["Online store", "Wholesale", "In-store"], [70, 12, 18]);
      const region = channel === "In-store" ? STORE_REGION : pickWeighted(rng, REGIONS, REGION_WEIGHTS);
      // Wholesale buyers order in bulk.
      const quantity =
        channel === "Wholesale"
          ? pickWeighted(rng, [6, 12, 24], [50, 35, 15])
          : pickWeighted(rng, [1, 2, 3], [72, 22, 6]);

      let discount = 0;
      if (blackFriday) discount = 0.2;
      else if (channel === "Wholesale") discount = 0.35;
      else if (rng() < 0.1) discount = 0.1;
      const cents = Math.round(product.cents * quantity * (1 - discount));

      let customer: string;
      if (customers.length > 0 && rng() < 0.4) {
        const u = rng();
        customer = customers[Math.floor(u * u * customers.length)];
      } else {
        customer = `CC-${String(customers.length + 1).padStart(5, "0")}`;
        customers.push(customer);
      }

      orderNumber++;
      rows.push([
        isoDate(day),
        `#${orderNumber}`,
        product.name,
        product.category,
        region,
        channel,
        customer,
        String(quantity),
        (cents / 100).toFixed(2),
      ]);
    }
  }
  return rows;
}

let cached: { seed: number; rows: string[][] } | undefined;

function rowsFor(seed: number): string[][] {
  if (!cached || cached.seed !== seed) cached = { seed, rows: generateCedarRows(seed) };
  return cached.rows;
}

export function cedarTable(seed: number = DEFAULT_SEED): RawTable {
  return { headers: [...CEDAR_HEADERS], rows: rowsFor(seed).map((r) => [...r]) };
}

export function cedarCsv(seed: number = DEFAULT_SEED): string {
  return Papa.unparse({ fields: [...CEDAR_HEADERS], data: rowsFor(seed) }, { newline: "\n" }) + "\n";
}
