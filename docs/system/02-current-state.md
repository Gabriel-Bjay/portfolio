# 02 Current state (2026-12-18)

What exists today on the branch `feat/clearcraft-revamp` (pull request #1). Nothing is online yet.

## Pages
| Route | What it is |
| --- | --- |
| `/` | Home: headline, the three services, past work (REMS, EquiTask), how I work, FAQ |
| `/chatbot` | AI Support Assistant demo. Opens on Maple Lane Property Management (Austin); switch to Twiga Brew Café |
| `/chatbot/embed` | The chat panel alone, shown inside the website widget (`public/chat-widget.js`) |
| `/extractor` | Document Data Extractor demo. Sample UK fuel invoice and a Nairobi mobile money receipt |
| `/dashboard` | Sales Dashboard demo. Opens on an upload box; samples for Cedar & Co. (USD) and Duka Digital (KES) |

## Server routes
| Route | What it does | AI service |
| --- | --- | --- |
| `POST /api/chat` | Answers a chat message from the business's knowledge, streamed, with sources | Gemini; offline fallback shows the best matching section |
| `POST /api/extract` | Reads an invoice or receipt image into fixed fields | Groq, Gemini as backup; samples use saved readings |
| `GET /api/extract` | Tells the page whether live reading is switched on | none |

The Dashboard needs no server: files are read and calculated in the browser.

## How the parts relate today
They don't. Each tool has its own sample businesses and its own data, and none of them reads
another's output. This is the main gap the restructure closes.

## Shared pieces
- Design tokens (colours, light and dark) in `src/app/globals.css`, a light/dark switch in the header.
- Header, footer, buttons, icons and the browser-style `AppFrame` in `src/components/`.
- Site content (name, services, past work, links) in `src/lib/site.ts`.

## Quality checks
- 461 unit tests (pure logic: search ranking, parsing, forecasting, sum checks, CSV safety and more).
- 118 browser tests on desktop and phone sizes, including automatic accessibility checks in
  light and dark mode.
- GitHub runs typecheck, lint, unit tests, a production build and the browser tests on every
  pull request (`.github/workflows/ci.yml`).

## Known gaps
- Pages read as white pages of text; the products are small and below the fold.
- The Dashboard opens empty; the visitor must click before seeing anything.
- The top menu has no direct links to the demos.
- The Extractor's sample business is a UK freight company, unrelated to the others.
- Rate limits are kept in server memory, so on serverless hosting they are approximate.
- FAQ answers on the home page still need Bjay's real terms (timings, revisions, support).
