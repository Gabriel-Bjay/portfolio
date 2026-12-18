"use client";

import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react";
import { AppFrame, Pill } from "@/components/AppFrame";
import { buttonPrimaryClass, buttonSecondaryClass } from "@/components/buttons";
import { AlertIcon, UploadIcon } from "@/components/icons";
import { documentsCsv, lineItemsCsv } from "./csv";
import { checkDraft, fromDraft, toDraft, type Draft } from "./draft";
import { ExtractedForm } from "./ExtractedForm";
import { formatAmount } from "./format";
import type { ExtractResponse } from "./handler";
import { prepareUpload } from "./prepare-upload";
import { SampleInvoice, SampleReceipt } from "./SampleDocuments";
import { SAMPLE_IDS, SAMPLES, type SampleId } from "./samples";
import type { Extraction } from "./schema";

type Source = { kind: "sample"; id: SampleId } | { kind: "upload"; url: string; name: string };
type ReadBy = "saved" | ExtractResponse["reader"];
type Phase = { name: "ready"; draft: Draft; readBy: ReadBy } | { name: "reading" } | { name: "error"; message: string };

const FICTIONAL: Record<SampleId, string> = {
  invoice: "Fictional demo business: Brightline Freight, Manchester, UK",
  receipt: "Fictional demo: a Nairobi shop's mobile money payment",
};

function download(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function sameDocument(a: Extraction, b: Extraction) {
  return a.documentNumber !== null && a.documentNumber === b.documentNumber && a.supplier === b.supplier;
}

/** Holds the demo's state: which document is shown, its reading, and the rows added so far. */
export function ExtractorDemo() {
  const [source, setSource] = useState<Source>({ kind: "sample", id: "invoice" });
  const [phase, setPhase] = useState<Phase>({ name: "ready", draft: toDraft(SAMPLES.invoice.extraction), readBy: "saved" });
  const [active, setActive] = useState<string | null>(null);
  const [rows, setRows] = useState<Extraction[]>([]);
  const [notice, setNotice] = useState("");
  const [live, setLive] = useState<boolean | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputId = useId();
  const uploadNoteId = useId();
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/extract", { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body: { live?: unknown }) => setLive(body.live === true))
      .catch(() => {
        if (!controller.signal.aborted) setLive(false);
      });
    return () => controller.abort();
  }, []);

  // Free the previous preview image when the document changes or the page closes.
  useEffect(() => {
    if (source.kind !== "upload") return;
    return () => URL.revokeObjectURL(source.url);
  }, [source]);

  const report = useMemo(() => (phase.name === "ready" ? checkDraft(phase.draft) : null), [phase]);

  function openSample(id: SampleId) {
    request.current?.abort();
    setSource({ kind: "sample", id });
    setPhase({ name: "ready", draft: toDraft(SAMPLES[id].extraction), readBy: "saved" });
    setActive(null);
    setNotice("");
  }

  async function openFile(file: File) {
    request.current?.abort();
    setNotice("");
    setActive(null);
    const prepared = await prepareUpload(file);
    if (!prepared.ok) {
      setPhase({ name: "error", message: prepared.error });
      return;
    }
    setSource({ kind: "upload", url: URL.createObjectURL(file), name: file.name });
    setPhase({ name: "reading" });
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mimeType: prepared.value.mimeType, image: prepared.value.base64 }),
        signal: controller.signal,
      });
      const body: unknown = await res.json().catch(() => null);
      if (controller.signal.aborted) return;
      if (res.ok && body && typeof body === "object" && "extraction" in body) {
        const { extraction, reader } = body as ExtractResponse;
        setPhase({ name: "ready", draft: toDraft(extraction), readBy: reader });
        return;
      }
      const message =
        body && typeof body === "object" && "error" in body && typeof body.error === "string"
          ? body.error
          : "The document couldn't be read right now. Please try again, or try a sample.";
      setPhase({ name: "error", message });
    } catch {
      if (!controller.signal.aborted) {
        setPhase({ name: "error", message: "Couldn't reach the server. Check your connection and try again." });
      }
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void openFile(file);
  }

  function addToSheet() {
    if (phase.name !== "ready") return;
    const data = fromDraft(phase.draft);
    const exists = rows.some((row) => sameDocument(row, data));
    setRows(exists ? rows.map((row) => (sameDocument(row, data) ? data : row)) : [...rows, data]);
    setNotice(exists ? "Updated this document in your spreadsheet." : "Added to your spreadsheet below.");
  }

  async function copyJson() {
    if (phase.name !== "ready") return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(fromDraft(phase.draft), null, 2));
      setNotice("Copied the data as JSON.");
    } catch {
      setNotice("Your browser blocked copying. Use the CSV download instead.");
    }
  }

  const address = source.kind === "sample" ? SAMPLES[source.id].fileName : source.name;
  const readBadge =
    phase.name === "ready" ? (
      phase.readBy === "saved" ? (
        <Pill>Saved reading of this sample</Pill>
      ) : (
        <Pill tone="success">Read live by AI</Pill>
      )
    ) : null;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <p className="text-sm text-muted">
          {source.kind === "sample" ? FICTIONAL[source.id] : "Your own document"}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sample documents">
          {SAMPLE_IDS.map((id) => {
            const current = source.kind === "sample" && source.id === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={current}
                onClick={() => openSample(id)}
                className={`min-h-11 rounded-full border px-4 text-sm transition-colors ${
                  current
                    ? "border-accent bg-accent-soft font-medium text-accent-soft-fg"
                    : "border-line bg-surface hover:border-accent"
                }`}
              >
                {SAMPLES[id].label}
              </button>
            );
          })}
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent ${
            dragging ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"
          }`}
        >
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,.pdf"
            className="sr-only"
            disabled={live === false}
            aria-describedby={uploadNoteId}
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Clearing the value lets the same file be chosen again after an error.
              event.target.value = "";
              if (file) void openFile(file);
            }}
          />
          <label
            htmlFor={inputId}
            className={`flex flex-col items-center gap-2 ${live === false ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
          >
            <span className="text-accent">
              <UploadIcon size={28} />
            </span>
            <span className="font-medium">Drop an invoice or receipt photo here</span>
            <span className="text-sm text-muted">
              or <span className="font-medium text-accent underline">choose a file</span> · JPG, PNG or WebP
            </span>
          </label>
          <p id={uploadNoteId} className="mx-auto mt-3 max-w-xl text-xs text-muted">
            {live === false
              ? "Reading your own files is switched off on this copy of the demo. The samples above still work."
              : "This site doesn't save your files. To read an upload, the image is sent to an AI service (Groq, with Google Gemini as backup). Use a sample, or a document with nothing private on it."}
          </p>
        </div>
      </div>

      <AppFrame address={address} badge={readBadge}>
        <div className="grid lg:grid-cols-2">
          <div className="border-b border-line bg-surface lg:border-b-0 lg:border-r">
            {source.kind === "sample" ? (
              source.id === "invoice" ? (
                <SampleInvoice active={active} />
              ) : (
                <SampleReceipt active={active} />
              )
            ) : (
              // An object URL of the visitor's own file; next/image cannot optimise blob: URLs.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={source.url} alt="Your uploaded document" className="mx-auto max-h-[640px] w-auto p-4" />
            )}
          </div>

          <div>
            {phase.name === "ready" && report ? (
              <ExtractedForm
                draft={phase.draft}
                report={report}
                onChange={(draft) => setPhase({ ...phase, draft })}
                onFocusField={setActive}
              />
            ) : phase.name === "reading" ? (
              <div className="space-y-3 p-6" aria-busy="true">
                <p role="status" className="text-sm text-muted">
                  Reading the document. This usually takes a few seconds…
                </p>
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-surface-2" />
                ))}
              </div>
            ) : phase.name === "error" ? (
              <div className="space-y-4 p-6">
                <p role="alert" className="flex gap-2 rounded-lg border border-danger p-3 text-sm text-danger">
                  <AlertIcon className="mt-0.5 shrink-0" />
                  <span>{phase.message}</span>
                </p>
                <button type="button" className={buttonSecondaryClass} onClick={() => openSample("invoice")}>
                  Show the sample invoice
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </AppFrame>

      {phase.name === "ready" && report ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="button" className={`${buttonPrimaryClass} disabled:cursor-not-allowed disabled:opacity-60`} onClick={addToSheet} disabled={report.issues > 0}>
            Add to spreadsheet
          </button>
          <button type="button" className={buttonSecondaryClass} onClick={copyJson}>
            Copy as JSON
          </button>
          <p role="status" className="text-sm text-muted">
            {report.issues > 0
              ? `Fix the ${report.issues === 1 ? "flagged item" : `${report.issues} flagged items`} to add this document.`
              : notice}
          </p>
        </div>
      ) : null}

      <SpreadsheetPreview rows={rows} onClear={() => setRows([])} />
    </div>
  );
}

function SpreadsheetPreview({ rows, onClear }: { rows: Extraction[]; onClear: () => void }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-lg font-semibold">
          Your spreadsheet{" "}
          <span className="font-normal text-muted">
            ({rows.length} {rows.length === 1 ? "document" : "documents"})
          </span>
        </h2>
        {rows.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonSecondaryClass} onClick={() => download(documentsCsv(rows), "documents.csv")}>
              Download documents CSV
            </button>
            <button type="button" className={buttonSecondaryClass} onClick={() => download(lineItemsCsv(rows), "line-items.csv")}>
              Download line items CSV
            </button>
            <button type="button" className="min-h-11 px-3 text-sm font-medium text-muted underline" onClick={onClear}>
              Clear
            </button>
          </div>
        ) : null}
      </div>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Documents you add appear here as rows, ready to download as a CSV for Excel or Google Sheets. In a real
          project they would go straight into your sheet, accounting software or database.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-semibold">Supplier</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Number</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Date</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Currency</th>
                <th scope="col" className="py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={`${row.documentNumber}-${i}`} className="border-b border-line last:border-0">
                  <td className="py-2 pr-3">{row.supplier}</td>
                  <td className="py-2 pr-3 font-mono text-xs">{row.documentNumber}</td>
                  <td className="py-2 pr-3">{row.issueDate}</td>
                  <td className="py-2 pr-3">{row.currency}</td>
                  <td className="py-2 text-right tabular-nums">{row.total === null ? "" : formatAmount(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
