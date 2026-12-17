import { describe, expect, it } from "vitest";
import { detectColumns } from "./detect";
import { normalizeOrders } from "./normalize";
import { CEDAR_HEADERS, cedarCsv, cedarTable, generateCedarRows } from "./sample-cedar";
import { SAMPLE_IDS, SAMPLES } from "./samples";

const rows = generateCedarRows();

describe("Cedar & Co. sample data", () => {
  it("is deterministic and differs from seed to seed", () => {
    expect(generateCedarRows(7)).toEqual(generateCedarRows(7));
    expect(generateCedarRows(7)).not.toEqual(generateCedarRows(8));
    expect(cedarCsv()).toBe(cedarCsv());
    expect(cedarTable().rows).toEqual(rows);
  });

  it("has well-formed rows with unique order IDs and dollar amounts", () => {
    expect(rows.length).toBeGreaterThan(6000);
    const ids = new Set<string>();
    for (const r of rows) {
      expect(r).toHaveLength(CEDAR_HEADERS.length);
      expect(r[8]).toMatch(/^\d+\.\d{2}$/);
      expect(Number(r[8])).toBeGreaterThan(0);
      ids.add(r[1]);
    }
    expect(ids.size).toBe(rows.length);
    expect(cedarCsv().split("\n")[0]).toBe(CEDAR_HEADERS.join(","));
  });

  it("is read as US dollars with every column detected", () => {
    const table = cedarTable();
    const { mapping } = detectColumns(table);
    const normalized = normalizeOrders(table, mapping);
    expect(normalized.currency).toBe("USD");
    expect(normalized.orders.length).toBe(rows.length);
  });

  it("is one of the samples the dashboard offers, alongside Duka Digital", () => {
    expect(SAMPLE_IDS).toEqual(["cedar", "duka"]);
    expect(SAMPLES.duka.csvPath).toBe("/dashboard/sample.csv");
    expect(SAMPLES.cedar.table().headers).toEqual([...CEDAR_HEADERS]);
  });
});
