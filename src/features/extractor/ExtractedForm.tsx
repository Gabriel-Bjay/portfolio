"use client";

import { useId } from "react";
import { AlertIcon, CheckIcon } from "@/components/icons";
import type { CheckReport, FieldCheck } from "./checks";
import type { Draft, DraftLine } from "./draft";
import { FIELD_KEYS, NUMBER_FIELDS, type FieldKey } from "./schema";

const LABELS: Record<FieldKey, string> = {
  supplier: "Supplier",
  documentNumber: "Document number",
  issueDate: "Date",
  dueDate: "Due date",
  currency: "Currency",
  subtotal: "Subtotal",
  taxRate: "Tax rate (%)",
  tax: "Tax",
  total: "Total",
};

const PLACEHOLDERS: Partial<Record<FieldKey, string>> = {
  issueDate: "YYYY-MM-DD",
  dueDate: "YYYY-MM-DD",
  currency: "e.g. GBP",
};

const inputClass =
  "min-h-10 w-full rounded-lg border bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted focus:outline-2 focus:outline-offset-1 focus:outline-accent";

function StatusMark({ check }: { check: FieldCheck }) {
  return check.status === "ok" ? (
    <span className="text-success" title="Checks passed">
      <CheckIcon size={18} />
      <span className="sr-only">Checks passed</span>
    </span>
  ) : (
    <span className="text-warning" title="Please check">
      <AlertIcon size={18} />
      <span className="sr-only">Please check</span>
    </span>
  );
}

function Note({ id, note }: { id: string; note?: string }) {
  if (!note) return null;
  return (
    <p id={id} className="mt-1 rounded-md bg-warning-soft px-2 py-1 text-xs font-medium text-warning">
      Please check: {note}
    </p>
  );
}

function Field({
  name,
  value,
  check,
  onChange,
  onFocus,
}: {
  name: FieldKey;
  value: string;
  check: FieldCheck;
  onChange: (value: string) => void;
  onFocus: (key: string | null) => void;
}) {
  const id = useId();
  const noteId = useId();
  const flagged = check.status === "check";
  return (
    <div className={name === "supplier" ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted">
        {LABELS[name]}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          value={value}
          inputMode={NUMBER_FIELDS.has(name) ? "decimal" : undefined}
          placeholder={PLACEHOLDERS[name] ?? "Not on document"}
          aria-invalid={flagged || undefined}
          aria-describedby={flagged ? noteId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => onFocus(name)}
          onBlur={() => onFocus(null)}
          className={`${inputClass} ${flagged ? "border-warning" : "border-line-strong"} ${
            NUMBER_FIELDS.has(name) ? "text-right tabular-nums" : ""
          }`}
        />
        <StatusMark check={check} />
      </div>
      <Note id={noteId} note={check.note} />
    </div>
  );
}

function LineCard({
  index,
  line,
  note,
  onChange,
  onFocus,
}: {
  index: number;
  line: DraftLine;
  note: string | null;
  onChange: (line: DraftLine) => void;
  onFocus: (key: string | null) => void;
}) {
  const baseId = useId();
  const noteId = `${baseId}-note`;
  const focus = { onFocus: () => onFocus(`line-${index}`), onBlur: () => onFocus(null) };
  const numberInput = (key: "quantity" | "unitPrice" | "amount", label: string) => (
    <div>
      <label htmlFor={`${baseId}-${key}`} className="mb-1 block text-xs text-muted">
        {label}
        <span className="sr-only">, line {index + 1}</span>
      </label>
      <input
        id={`${baseId}-${key}`}
        value={line[key]}
        inputMode="decimal"
        aria-describedby={note ? noteId : undefined}
        onChange={(event) => onChange({ ...line, [key]: event.target.value })}
        {...focus}
        className={`${inputClass} text-right tabular-nums ${note ? "border-warning" : "border-line-strong"}`}
      />
    </div>
  );
  return (
    <li className={`rounded-lg border p-3 ${note ? "border-warning" : "border-line"}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={`${baseId}-description`} className="sr-only">
            Description, line {index + 1}
          </label>
          <input
            id={`${baseId}-description`}
            value={line.description}
            placeholder="Description"
            onChange={(event) => onChange({ ...line, description: event.target.value })}
            {...focus}
            className={`${inputClass} border-line-strong`}
          />
        </div>
        <span className="pt-2.5">
          <StatusMark check={note ? { status: "check" } : { status: "ok" }} />
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 pr-[26px]">
        {numberInput("quantity", "Qty")}
        {numberInput("unitPrice", "Unit price")}
        {numberInput("amount", "Amount")}
      </div>
      <Note id={noteId} note={note ?? undefined} />
    </li>
  );
}

/** The extracted data as an editable form. Every edit re-runs the checks, so a person sees a
 *  warning clear the moment they fix the value. */
export function ExtractedForm({
  draft,
  report,
  onChange,
  onFocusField,
}: {
  draft: Draft;
  report: CheckReport;
  onChange: (draft: Draft) => void;
  onFocusField: (key: string | null) => void;
}) {
  const headingId = useId();
  const setField = (key: FieldKey, value: string) => onChange({ ...draft, fields: { ...draft.fields, [key]: value } });
  const setLine = (index: number, line: DraftLine) =>
    onChange({ ...draft, lines: draft.lines.map((l, i) => (i === index ? line : l)) });

  return (
    <section aria-labelledby={headingId} className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="text-base font-semibold">
          Extracted data
          <span className="ml-2 text-sm font-normal capitalize text-muted">{draft.documentType}</span>
        </h2>
        <p
          role="status"
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            report.issues === 0 ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
          }`}
        >
          {report.issues === 0
            ? "All checks passed"
            : `${report.issues} ${report.issues === 1 ? "item" : "items"} to check`}
        </p>
      </div>

      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        {FIELD_KEYS.map((key) => (
          <Field
            key={key}
            name={key}
            value={draft.fields[key]}
            check={report.fields[key]}
            onChange={(value) => setField(key, value)}
            onFocus={onFocusField}
          />
        ))}
      </div>

      {draft.lines.length > 0 ? (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Line items</h3>
          <ol className="space-y-2">
            {draft.lines.map((line, i) => (
              <LineCard
                // Lines are only edited in place, never reordered, so the index is stable.
                key={i}
                index={i}
                line={line}
                note={report.lines[i]}
                onChange={(next) => setLine(i, next)}
                onFocus={onFocusField}
              />
            ))}
          </ol>
        </div>
      ) : (
        <p className="text-sm text-muted">No line items on this document.</p>
      )}
    </section>
  );
}
