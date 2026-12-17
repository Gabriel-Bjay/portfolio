// The demo data sets the dashboard can load. Both stores are fictional.
import { cedarTable } from "./sample-cedar";
import { SAMPLE_FILE_NAME, SAMPLE_LABEL, sampleTable } from "./sample";
import type { RawTable } from "./types";

export const SAMPLE_IDS = ["cedar", "duka"] as const;
export type SampleId = (typeof SAMPLE_IDS)[number];

/** What the dashboard opens with. */
export const DEFAULT_SAMPLE: SampleId = "cedar";

export type SampleInfo = {
  /** Shown on the switch, e.g. "Cedar & Co. Home Goods (USD)". */
  choice: string;
  /** Sentence fragment for notes, e.g. "Cedar & Co. Home Goods, a fictional store". */
  label: string;
  fileName: string;
  /** Route that serves the same data as a CSV download. */
  csvPath: string;
  table: () => RawTable;
};

export const SAMPLES: Record<SampleId, SampleInfo> = {
  cedar: {
    choice: "Cedar & Co. Home Goods (USD)",
    label: "Cedar & Co. Home Goods, a fictional store",
    fileName: "cedar-co-sample.csv",
    csvPath: "/dashboard/cedar-sample.csv",
    table: () => cedarTable(),
  },
  duka: {
    choice: "Duka Digital, Nairobi (KES)",
    label: SAMPLE_LABEL,
    fileName: SAMPLE_FILE_NAME,
    csvPath: "/dashboard/sample.csv",
    table: () => sampleTable(),
  },
};
