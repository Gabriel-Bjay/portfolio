import type { ReactNode } from "react";

/** The key of the field being edited ("total", "line-2"…), so the matching spot on the paper
 *  can light up, like a person tracing a finger along the invoice. */
type Props = { active: string | null };

function Mark({ id, active, children, className = "" }: { id: string; active: string | null; children: ReactNode; className?: string }) {
  const on = active === id;
  return (
    <span
      data-field={id}
      className={`rounded-sm transition-colors ${on ? "bg-accent-soft text-accent-soft-fg ring-2 ring-accent" : ""} ${className}`}
    >
      {children}
    </span>
  );
}

const LINES = [
  ["Diesel, bulk delivery (litres)", "600", "£1.35", "£810.00"],
  ["AdBlue (litres)", "100", "£0.90", "£90.00"],
  ["Engine oil 15W-40, 5 L", "4", "£22.50", "£90.00"],
  ["Delivery charge", "1", "£30.00", "£30.00"],
] as const;

/** A fictional UK supplier invoice. The due date is "handwritten" so the saved reading can
 *  contain a realistic slip for the checks to catch. */
export function SampleInvoice({ active }: Props) {
  return (
    <article aria-label="Sample invoice from Northgate Fuel Supplies" className="space-y-5 p-5 text-[13px] leading-relaxed sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-base font-bold tracking-tight">
            <Mark id="supplier" active={active}>
              Northgate Fuel Supplies Ltd
            </Mark>
          </p>
          <p className="text-muted">Unit 7, Canal Side Trading Estate, Manchester</p>
        </div>
        <p className="text-xl font-bold tracking-widest text-muted">INVOICE</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Bill to</p>
          <p className="font-medium">Brightline Freight Ltd</p>
          <p className="text-muted">Depot 3, Manchester</p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-muted">Invoice no.</dt>
          <dd>
            <Mark id="documentNumber" active={active} className="font-mono">
              NGF-2026-8842
            </Mark>
          </dd>
          <dt className="text-muted">Invoice date</dt>
          <dd>
            <Mark id="issueDate" active={active}>
              4 December 2026
            </Mark>
          </dd>
          <dt className="text-muted">Due date</dt>
          <dd>
            <Mark id="dueDate" active={active} className="inline-block -rotate-2 px-1 text-[15px] text-accent">
              {/* Handwriting look; the font stack falls back to any cursive face. */}
              <span style={{ fontFamily: "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive" }}>4 Jan 2027</span>
            </Mark>
          </dd>
        </dl>
      </div>

      <table className="w-full text-left">
        <caption className="sr-only">Invoice lines</caption>
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="py-1.5 font-semibold">Description</th>
            <th scope="col" className="py-1.5 text-right font-semibold">Qty</th>
            <th scope="col" className="hidden py-1.5 text-right font-semibold sm:table-cell">Unit price</th>
            <th scope="col" className="py-1.5 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {LINES.map(([description, qty, price, amount], i) => {
            const on = active === `line-${i}`;
            return (
              <tr
                key={description}
                data-field={`line-${i}`}
                className={`border-b border-line transition-colors ${on ? "bg-accent-soft text-accent-soft-fg" : ""}`}
              >
                <td className="py-1.5 pr-2">{description}</td>
                <td className="py-1.5 text-right tabular-nums">{qty}</td>
                <td className="hidden py-1.5 text-right tabular-nums sm:table-cell">{price}</td>
                <td className="py-1.5 text-right tabular-nums">{amount}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="ml-auto grid w-full max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
        <dt className="text-muted">Subtotal</dt>
        <dd className="text-right">
          <Mark id="subtotal" active={active}>
            £1,020.00
          </Mark>
        </dd>
        <dt className="text-muted">
          VAT{" "}
          <Mark id="taxRate" active={active}>
            20%
          </Mark>
        </dt>
        <dd className="text-right">
          <Mark id="tax" active={active}>
            £204.00
          </Mark>
        </dd>
        <dt className="border-t border-line pt-1 font-semibold">
          Total due{" "}
          <Mark id="currency" active={active} className="text-xs font-normal text-muted">
            (GBP)
          </Mark>
        </dt>
        <dd className="border-t border-line pt-1 text-right font-semibold">
          <Mark id="total" active={active}>
            £1,224.00
          </Mark>
        </dd>
      </dl>

      <p className="border-t border-line pt-3 text-xs text-muted">
        Payment terms: 30 days. Fictional document made for this demo.
      </p>
    </article>
  );
}

/** A fictional mobile money payment confirmation, as a Nairobi shop owner would screenshot it.
 *  Generic on purpose: no real provider's name or branding. */
export function SampleReceipt({ active }: Props) {
  return (
    <div className="flex justify-center p-5 sm:p-8">
      <article
        aria-label="Sample mobile money payment confirmation"
        className="w-full max-w-xs space-y-3 rounded-2xl border border-line bg-surface-2 p-4 text-[13px] leading-relaxed"
      >
        <p className="text-center text-xs text-muted">Messages · Today 4:15 PM</p>
        <div className="rounded-xl rounded-tl-sm border border-line bg-surface p-3">
          <p>
            <Mark id="documentNumber" active={active} className="font-mono font-semibold">
              QK72H9XB4P
            </Mark>{" "}
            Confirmed.{" "}
            <Mark id="currency" active={active}>
              Ksh
            </Mark>
            <Mark id="total" active={active} className="font-semibold">
              2,350.00
            </Mark>{" "}
            paid to{" "}
            <Mark id="supplier" active={active} className="font-semibold">
              MAMA NJERI GROCERIES
            </Mark>
            . Till 482913 on{" "}
            <Mark id="issueDate" active={active}>
              12/12/26
            </Mark>{" "}
            at 4:15 PM. Transaction cost, Ksh0.00.
          </p>
        </div>
        <p className="text-center text-xs text-muted">Fictional message made for this demo.</p>
      </article>
    </div>
  );
}
