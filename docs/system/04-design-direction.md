# 04 Design direction: bold colour and product shots

## 1. The aim
Today the pages read as white pages with words, and the products sit small and low on the
page. The new direction keeps the clean feel but makes **the product the main picture** and uses
**colour to give each page structure and energy**.

## 2. Principles
1. **Show, then tell.** Every page opens with something working or a large screenshot of it,
   above the fold. Text explains what the visitor is already looking at.
2. **Colour has a job.** Brand colour marks actions and key moments. Each tool has its own
   colour, used the same way everywhere, so visitors learn the system at a glance.
3. **Numbers stand out.** Results are shown as large figures (for example "KES 412,300 sales this month"),
   not buried in sentences.
4. **Nothing opens empty.** Upload boxes move to the side ("Use your own file"); the café's data
   is already loaded.
5. **Same rules in light and dark.** Every colour comes from the design tokens and keeps 4.5:1
   contrast in both modes.

## 3. Colour system
| Role | Colour | Used for |
| --- | --- | --- |
| Brand | Indigo (today's accent) | Buttons, links, the home page hero band |
| Customer Assistant | Teal | Its icon, page header band, chat accents |
| Document Extractor | Amber | Its icon, page header band, flagged-field highlights |
| Sales Dashboard | Indigo-violet | Its icon, page header band, the main chart series |
| Success, warning, error | Green, amber text on soft amber, red | Status only, never decoration |

New tokens per tool (for example `--tool-assistant`, `--tool-assistant-soft`) sit next to the
existing ones in `globals.css`, with light and dark values.

## 4. Page layouts

### Home
1. **Hero band** in brand colour: one-line promise, two buttons (See the back office, Hire me on
   Fiverr), and a large screenshot of the back office overview, angled slightly off the band.
2. **Three service cards**, each in its tool colour, with a small live preview and one
   fact it can back up ("Shows the source of every answer", "Checks every total", "Forecast
   with a likely range").
3. **"A week at Twiga Brew Café"**: three steps in a row, each with a screenshot, telling the
   joined-up story from the product brief.
4. Past work, how I work, FAQ, then a final call to action band.

### Service page (`/chatbot`, `/extractor`, `/dashboard`)
1. Header band in the tool's colour: name, one-line promise, "Try it below" and "Hire me".
2. The live tool, full width, already loaded with Twiga's data.
3. "What you get" (3 to 4 points), "How it works" (3 steps with small screenshots).
4. "Try another business" (if kept), then "How it's built" folded away for technical readers.

### Back office (`/demo`)
- Side menu (Overview, Customer questions, Invoices, Sales) with tool colours on the icons;
  on phones it becomes a bottom bar.
- Overview: four figure tiles (sales, spending, profit, invoices to check), a sales and spending
  chart, latest invoices, latest customer questions.
- A clear "Fictional demo business" label and a "Reset demo" button in the header.

## 5. Product shots
- Real screenshots of the running app, never mock-ups, taken with `scripts/screenshot.mjs` at
  desktop and phone sizes in light and dark mode.
- The same shots become the Fiverr gig gallery images, so the gigs and the site match.
- Shown inside the existing browser-style frame, large, with a soft shadow.

## 6. Type and spacing
- Inter stays. Larger page headings (up to 56px on desktop) and figure tiles (36 to 44px).
- More space between sections, and alternating section backgrounds (white, light grey, a soft
  tool colour) so the page has rhythm without borders everywhere.

## 7. Mock-ups before code
After these documents are agreed, Bjay generates 3 mock-ups in Stitch from prompts written to
this direction: the home page, one service page and the back office overview. The best parts
are agreed, then built.
