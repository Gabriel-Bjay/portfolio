# Bjay Makara: live demos for small businesses

Working demos of the tools I build for clients: an AI support assistant, a document data
extractor and a sales dashboard. Each one runs in the browser and works without sign-up.

All demo businesses and their data are fictional.

## The demos

| Demo | What it does | Route |
| --- | --- | --- |
| AI Support Assistant | Answers customer questions from a business's own FAQs and policies, and shows the section each answer came from. Adds to any website with one script tag. | `/chatbot` |
| Document Data Extractor | Reads an invoice or receipt image, pulls out supplier, dates, totals and line items, and checks the maths so anything wrong is flagged for a person to fix. | `/extractor` |
| Sales Dashboard | Turns a sales spreadsheet (CSV or Excel) into charts, a forecast and plain-English insights. Everything is calculated in the browser. | `/dashboard` |

Each demo has an international example and an African one (Nairobi, prices in KES), to show it
works in any market.

## Run it locally

Needs Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

No API keys are needed. Without them the support assistant answers by showing the
best-matching FAQ section, and the extractor shows saved results for its sample documents.
To turn on the AI features, copy `.env.example` to `.env.local` and add your keys.

## Checks

```bash
npm run typecheck
npm run lint
npm test                 # unit tests (Vitest)
npm run build
npx playwright test      # browser and accessibility tests, desktop and phone
```

The same checks run on every pull request through GitHub Actions.

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zod, Recharts, Google Gemini
and Groq, Vitest, Playwright with axe accessibility checks.

## Project layout

```
src/app/          routes and API endpoints
src/features/     one folder per demo: components, logic and unit tests side by side
src/components/   shared header, footer, buttons and icons
e2e/              browser tests, one file per demo
docs/features/    design notes for each demo
```

## Contact

Hire me on [Fiverr](https://www.fiverr.com/bjay_makara) or see my [CV](https://gabriel-bjay.github.io/Resume-Portfolio/).
