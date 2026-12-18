# Document Data Extractor: invoice and receipt images → checked data

A small business owner or bookkeeper uploads a photo or screenshot of an invoice or receipt. An AI
model reads it into fixed fields (supplier, number, dates, currency, amounts, line items). Then
**plain code, not the model, checks the numbers add up** and flags anything that looks wrong. The
person fixes the flagged items and adds the document to a spreadsheet, downloaded as CSV.

Sells the Fiverr gig: *"I will build an AI tool that pulls data from your invoices and receipts."*

## Owned paths (scope word: `extractor`)
`src/app/extractor/**`, `src/app/api/extract/**`, `src/features/extractor/**`, `e2e/extractor.spec.ts`,
this file.

## User flow
1. The page opens on **a sample invoice** (fictional UK fuel supplier). Its saved reading has one
   realistic slip: the handwritten due date was read as 2026-01-04 instead of 2027-01-04.
2. The form beside it shows every field with a tick or a warning. The slip shows as
   "Please check: Due date is before the invoice date." and **Add to spreadsheet** stays disabled.
3. Focusing a field lights up the same spot on the paper, so the person can compare quickly.
4. Fixing the date turns the status to "All checks passed". The document can be added to the
   spreadsheet below, downloaded as two CSVs (documents, line items) or copied as JSON.
5. A second sample is a mobile money payment message from a Nairobi shop (generic, no real brand).
6. **Upload** (JPG, PNG or WebP): the browser shrinks the image, sends it to `/api/extract`, and
   shows "Read live by AI". PDFs get a message asking for a screenshot of the page instead.

## Logic (pure `.ts`, unit-tested)
- `schema.ts`: one zod schema for a reading plus a hand-written JSON schema for the models.
  Amount strings like "£1,224.00" become numbers; blanks become null.
- `checks.ts`: required fields, date format, due date after issue date, 3-letter currency,
  quantity × price = amount per line, lines add up to subtotal, tax matches the rate,
  subtotal + tax = total. Tolerance 0.02. **Confidence comes from these checks, not the model.**
- `csv.ts`: quotes cells when needed and puts `'` before text starting with `= + - @`, so a hostile
  document can't plant a formula in someone's sheet.
- `draft.ts`: the form keeps strings; typed text in a number box is flagged "Not a number."
- `image.ts`: checks the file's first bytes really are JPEG, PNG or WebP.

## Server
- `POST /api/extract` takes `{ mimeType, image }` (base64). Order of refusals: rate limit (5 a
  minute per address) → no AI key (503) → body too large (413) → bad input (400) → image bytes
  don't match the type (400). Then each reader is tried in turn with a 30 s timeout.
- Readers: **Groq** (`GROQ_API_KEY`, model `GROQ_MODEL`, default `qwen/qwen3.8-27b`, strict
  JSON schema) first, **Gemini** (`GEMINI_API_KEY`) as backup. A wrong-shaped answer moves on to
  the next reader. If every key field is empty the image isn't a document (422).
- `GET /api/extract` returns `{ live }` so the page can switch uploads off when no key is set.
- Logs hold only the reader, error type and status. Never the image or its text.
- The prompt tells the model to ignore any instructions written on the document.

## Limits and why
- Vercel caps a function's request body at 4.5 MB, so the browser resizes to at most 2000 px and
  re-encodes as JPEG until it is under about 2.9 MB (≈ 3.9 MB as base64).
- Groq reads images, not PDFs. PDF support would need a PDF-to-image step first.
- The site saves nothing. The upload note says plainly that the image goes to Groq (or Gemini).
  It does not promise the AI service keeps nothing.

## Tests
- Unit: `src/features/extractor/*.test.ts` (checks, csv, draft, schema, handler with fake
  readers, providers with a fake fetch and Gemini client, upload preparation).
- Browser: `e2e/extractor.spec.ts` covers light and dark mode with axe, the due date flag and
  fix, the receipt, the highlight, both CSV downloads, upload off without a key, a mocked live
  reading, a failed reading, the PDF message and no horizontal scroll at 390 px.

## Ideas for later
- PDF upload (render the first page to an image in the browser).
- Several documents at once, with a queue.
- Send rows to Google Sheets or an accounting tool instead of a CSV.
