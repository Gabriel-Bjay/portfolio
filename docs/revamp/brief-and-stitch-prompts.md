# Site revamp: brief and Stitch prompts

Written 2026-12-17. Decisions by Bjay: international buyers first with one Africa example, plain app names, the name "Bjay Makara", a clean light SaaS look.

## 1. The brief

**Who we sell to:** owners and managers of small businesses in the US, UK, Europe and Australia who found me on Fiverr. They are not developers. They want to see, in under a minute, that I can build the thing they need, and picture it in their own business.

**What the site must do:**
1. Show three services, one per Fiverr gig, each with a working demo.
2. Make every demo feel like a real product used by a real (fictional, labelled) business.
3. Build trust: real projects, how I work, quick answers, a clear "Hire me on Fiverr" button.

**Names**

| Old | New | Demo business (fictional, labelled) | Africa example |
|---|---|---|---|
| Jibu | AI Support Assistant | Maple Lane Property Management, a rental company in Austin, Texas | Twiga Brew Café, Nairobi, answers in Swahili too |
| (new) | Document Data Extractor | Brightline Freight, a small logistics firm in Manchester, UK, reading supplier invoices | An M-Pesa style payment receipt |
| Mauzo Insights | Sales Dashboard | Cedar & Co. Home Goods, an online shop, prices in USD | Duka Digital, Nairobi, prices in KES |

The Africa examples sit behind a small "Try another business" switch, to show the apps work in any language and market.

**Look:** white and soft grey backgrounds, one strong brand colour, crisp modern type, generous spacing, product screens shown inside app frames, light shadows, rounded corners (8 to 12 px). Dark mode stays as an option, but light is the default.

**Voice:** short, plain, outcome first. "Answer customer questions 24/7 from your own documents", not "RAG chatbot with BM25 retrieval". Technical detail goes in a small "How it's built" section for buyers who care.

## 2. How to use the prompts in Stitch

1. Create one Stitch project called "Bjay Makara site".
2. Paste prompt 0 first (it sets the style). Then paste prompts 1 to 5 one at a time, in the same project, so the screens share one style.
3. Generate on desktop (1440 px wide) except prompt 5, which is mobile.
4. If a screen comes out generic, reply in Stitch: "Keep the layout, make it feel like a real product, less template". Two rounds per screen at most.
5. Export all screens (zip or HTML) and send them to me. I review them, we pick, and then I build in code.

## 3. The prompts

### Prompt 0: style (paste first)

```
Design system for a freelance developer's services website and its product demos.
Audience: small business owners in the US, UK and Europe. They are not technical.
Look: clean light SaaS. White (#FFFFFF) and very light grey (#F7F8FA) backgrounds, near-black text (#0F172A), muted grey secondary text.
One brand colour only: deep indigo (#4F46E5) for buttons, links and highlights, with a soft indigo tint (#EEF2FF) for highlighted areas. Green only for success, red only for errors.
Type: Inter or a similar clean sans serif. Large confident headings, 16 px body text, comfortable line height.
Shapes: 10 px rounded corners, thin 1 px light grey borders, soft shadows only on cards that float.
Product screens are shown inside realistic app frames (browser window or app shell with sidebar).
Generous white space. No stock photos of people, no gradients behind text, no neon, no glassmorphism.
Accessible: 4.5:1 contrast, visible focus rings, labelled form fields.
```

### Prompt 1: home page (desktop)

```
Home page for "Bjay Makara", a full-stack developer who builds AI features and business dashboards for small businesses. Use the design system from the previous prompt.

Sections, top to bottom:
1. Top bar: "Bjay Makara" wordmark on the left; links "Services", "Work", "How I work", "FAQ"; an indigo button "Hire me on Fiverr" on the right.
2. Hero: headline "AI assistants and dashboards that save your team hours every week". Subline: "I build them for small businesses. Try the live demos below, they work right now." Two buttons: "Try the demos" (indigo) and "See my work" (outline). On the right, a stacked preview of three product screens in app frames: a chat window, an invoice with extracted fields highlighted, and a sales chart.
3. Three service cards in a row, each with an icon, a title, one sentence, three bullet benefits and a "Try the live demo" link:
   - "AI Support Assistant": answers customer questions 24/7 from your own documents, and shows where each answer came from.
   - "Document Data Extractor": turns PDFs, invoices and receipts into clean rows in your spreadsheet or database.
   - "Sales Dashboard": upload a spreadsheet, get charts, a forecast and plain-English insights.
4. "Real projects" strip: two case study cards with small screenshots: "Property management system" (owner, agent and tenant portals with billing) and "Fair task allocation app" (assigns work by skills and workload). Each with a "Live demo" link.
5. "How I work": four numbered steps in a row: "Tell me what you need", "I confirm scope and price", "You see progress every few days", "Delivered with a short handover guide".
6. FAQ: five questions in an accordion (timeline, what I need from you, revisions, hosting, support after delivery).
7. Final call to action band in soft indigo tint: "Have a project like this?" and the "Hire me on Fiverr" button.
8. Footer: "Bjay Makara, Nairobi, Kenya. Working with clients worldwide." Links to GitHub and CV. Small note: "All demo businesses are fictional."
```

### Prompt 2: AI Support Assistant demo (desktop)

```
Demo page for the "AI Support Assistant" service. Same design system.

Layout: page header, then two columns.
Header: small label "Live demo", title "AI Support Assistant", one sentence: "Answers your customers 24/7 using only your own documents, and shows the source of every answer." A small pill: "Fictional demo business: Maple Lane Property Management, Austin, Texas". A switch "Try another business: Twiga Brew Café, Nairobi (English and Swahili)".

Left column (40%): "How it works" with three numbered steps and small icons: "Add your FAQs, policies or manuals", "Customers ask in their own words", "Answers cite the exact section they came from". Below that, "Add it to your website with one line of code" with a code snippet box and a Copy button. Below that, a small "How it's built" expandable section.

Right column (60%): a realistic chat window in an app frame, titled "Maple Lane Help". Show a conversation:
- Customer: "Can I have a dog in my apartment?"
- Assistant: a short friendly answer about the pet policy (two pets max, $300 deposit), with a small source chip under it: "Source: Pet policy".
- Customer: "How do I report a broken heater?"
- Assistant: an answer with three short steps and a source chip "Source: Maintenance requests".
Above the input, three suggestion chips: "When is rent due?", "How do I renew my lease?", "Is parking included?". Input box "Ask a question" with a send button. A small status badge in the chat header: "AI answers on".

Bottom right corner of the page: a round floating chat button, as it would appear on a client's website.
```

### Prompt 3: Document Data Extractor demo (desktop)

```
Demo page for the "Document Data Extractor" service. Same design system.

Header: label "Live demo", title "Document Data Extractor", one sentence: "Upload an invoice or receipt. Get clean, checked data you can send to your spreadsheet or system." Pill: "Fictional demo business: Brightline Freight, Manchester, UK".

Main area, two panels side by side inside one app frame:
- Left panel: a preview of an uploaded PDF supplier invoice (letterhead "Northgate Fuel Supplies", invoice number, date, a table of 4 line items, subtotal, VAT 20%, total in GBP). Coloured highlight boxes on the invoice show where each field was found.
- Right panel: "Extracted data" as a clean form: Supplier, Invoice number, Invoice date, Due date, Currency, Subtotal, VAT, Total, plus a small table of the 4 line items. Each field has a small confidence dot (green high, amber check this). One field is amber with the note "Please check: date was handwritten".
Under the panels, a row of actions: "Export to Excel", "Export CSV", "Copy as JSON", and an indigo button "Approve and save".

Above the frame, an upload strip: drag and drop area "Drop a PDF, JPG or PNG here", plus "Try a sample invoice" and "Try a sample receipt (M-Pesa style)" buttons.
Small privacy note: "Demo files are processed and then deleted. Nothing is stored."
```

### Prompt 4: Sales Dashboard demo (desktop)

```
Demo page for the "Sales Dashboard" service, shown after a sample file has been loaded. Same design system.

Header: label "Live demo", title "Sales Dashboard", one sentence: "Upload a sales spreadsheet and get charts, a forecast and plain-English insights in seconds." Pill: "Fictional demo business: Cedar & Co. Home Goods (USD)". Switch: "Try another business: Duka Digital, Nairobi (KES)". Buttons on the right: "Upload your own file", "Export summary".

Dashboard inside an app frame with a slim left sidebar (Overview, Products, Customers, Forecast) and a filter bar on top (date range: Last 90 days, channel, category).
Content:
1. Four KPI cards: Revenue $84,210 (+12% vs previous period), Orders 1,932, Average order $43.59, Returning customers 38%. Each with a tiny sparkline.
2. A wide line chart "Revenue by week" with a dashed forecast continuing for 4 weeks and a light shaded range.
3. Two cards side by side: "Top products" as a horizontal bar chart (5 items plus "Other"), and "Sales by weekday" as a column chart.
4. An "Insights" card with four short plain-English sentences, each with a small icon, for example: "Revenue grew 12% compared with the previous 90 days, mostly from Bedding." and "Fridays bring 23% of weekly sales. Consider running promotions on Thursdays."
Small note at the bottom: "Your file never leaves your device. Everything is calculated in your browser."
```

### Prompt 5: home page (mobile)

```
Mobile version (390 px wide) of the "Bjay Makara" home page from prompt 1. Same design system.
Top bar with the wordmark and a menu button. Hero headline and the two buttons stacked full width, with one product preview (the chat window) below them. The three service cards stacked, each with its "Try the live demo" link. The "How I work" steps as a vertical list. FAQ accordion. A sticky bottom bar with the "Hire me on Fiverr" button. No horizontal scrolling.
```
