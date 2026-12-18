import type { Extraction } from "./schema";

export const SAMPLE_IDS = ["invoice", "receipt"] as const;
export type SampleId = (typeof SAMPLE_IDS)[number];

type Sample = {
  /** Button text. */
  label: string;
  /** Shown in the document frame's address bar. */
  fileName: string;
  /** The saved reading of this sample, so the demo works with no AI key and costs nothing.
   *  It keeps one realistic misread (see the invoice's due date) so the checks have
   *  something to catch. */
  extraction: Extraction;
};

export const SAMPLES: Record<SampleId, Sample> = {
  invoice: {
    label: "Sample supplier invoice (UK)",
    fileName: "northgate-invoice-NGF-2026-8842",
    extraction: {
      documentType: "invoice",
      supplier: "Northgate Fuel Supplies Ltd",
      documentNumber: "NGF-2026-8842",
      issueDate: "2026-12-04",
      // The due date is handwritten as "4 Jan 2027". Reading the year as 2026 is the kind of
      // slip that happens with handwriting, and the date check flags it.
      dueDate: "2026-01-04",
      currency: "GBP",
      subtotal: 1020,
      taxRate: 20,
      tax: 204,
      total: 1224,
      lineItems: [
        { description: "Diesel, bulk delivery (litres)", quantity: 600, unitPrice: 1.35, amount: 810 },
        { description: "AdBlue (litres)", quantity: 100, unitPrice: 0.9, amount: 90 },
        { description: "Engine oil 15W-40, 5 L", quantity: 4, unitPrice: 22.5, amount: 90 },
        { description: "Delivery charge", quantity: 1, unitPrice: 30, amount: 30 },
      ],
    },
  },
  receipt: {
    label: "Sample mobile money receipt (Kenya)",
    fileName: "payment-confirmation-QK72H9XB4P",
    extraction: {
      documentType: "receipt",
      supplier: "Mama Njeri Groceries",
      documentNumber: "QK72H9XB4P",
      issueDate: "2026-12-12",
      dueDate: null,
      currency: "KES",
      subtotal: null,
      taxRate: null,
      tax: null,
      total: 2350,
      lineItems: [],
    },
  },
};
