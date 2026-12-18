# 01 Product brief

## 1. In one sentence
A small back office for one café that shows, in a working app, how AI can answer customers,
read supplier invoices and turn the numbers into decisions, all built by Bjay Makara.

## 2. The problem
A small business owner spends hours a week on work that is repetitive but needs care:
- answering the same customer questions (opening hours, menu, delivery, prices);
- typing supplier invoices and receipts into a spreadsheet, and catching mistakes;
- working out from a sales sheet what is selling, what it costs, and what is left over.

Most owners don't need a big system for this. They need a few small tools that work on the
documents they already have, and that fit together.

## 3. Who it is for
**First: small business owners who might hire Bjay on Fiverr.** They are busy, not technical,
and decide in a few minutes. They need to see their own problem solved, in plain language,
before they read any detail.

**Second: technical readers** (clients' developers, recruiters) who want to see how it is
built. They get a "How it's built" section on each page and the code on GitHub.

## 4. The story the site tells
Twiga Brew Café is a fictional café in Westlands, Nairobi. One week in its back office:

1. **Customers ask questions.** The **Customer Assistant** answers from the café's own menu and
   policies, in English or Swahili, and shows where each answer came from. When it doesn't
   know, it says so and points to the staff.
2. **Supplier invoices arrive.** The owner photographs an invoice from the coffee roaster or the
   dairy. The **Document Extractor** reads it, code checks that the sums add up, and the owner
   fixes anything flagged before saving it. Saved invoices become the café's **spending**.
3. **The owner looks at the numbers.** The **Sales Dashboard** shows sales, spending and what is
   left over (profit) by week, the best sellers, the busiest days and a forecast, with plain
   English notes such as "Milk costs rose 18% this month".

Each tool still has its own page, because buyers shop for one service at a time. The joined
app shows they can also be built to work together.

All demo businesses and documents are fictional and labelled as such on every page.

## 5. Scope

### In scope for this version
- A shared Twiga Brew Café profile that every tool reads: menu, policies, suppliers, a year of
  sales, and a set of supplier invoices.
- The three tools working on that shared data, plus "use your own file" in each.
- Invoices saved in the Extractor appear as spending in the Dashboard.
- A home page and one sales page per service, in the new design (see 04).
- Light and dark mode, phone to desktop, accessible (WCAG 2.1 AA).
- Works with no AI key: samples use saved AI readings. Live AI reading of uploads when keys are set.

### Out of scope for this version
- Accounts, logins, or saving data on a server.
- Payments, ordering or stock control.
- Reading PDFs (images only for now).
- Owner questions about the numbers in the Assistant ("How much did we spend on milk?"). Planned for later.

### Parked
- **Mtaa** (3D view of AI agents): unrelated to the café story. Its notes stay in the repo
  but it is not part of this build.

### Decision needed: the other sample businesses
Today the tools also show Maple Lane Property Management (Austin), Cedar & Co. Home Goods (US),
Duka Digital (Nairobi) and a UK fuel supplier invoice.
- **Option A (recommended): keep one per tool** under "Try another business". It shows that
  each tool adapts to other industries and countries, which matters to international buyers.
- **Option B: remove them.** Less to maintain, one clear story.

### Money
The café works in Kenyan shillings (KES). Every amount shows its currency, so it reads clearly
to buyers elsewhere. The "try another business" examples (if kept) cover USD and GBP.

## 6. What success looks like
- A visitor understands what Bjay builds within 10 seconds of opening the home page.
- Every service page has a working demo visible without scrolling or uploading anything.
- A visitor can follow the café's week across all three tools in under 3 minutes.
- Every page passes the automatic accessibility and browser tests in light and dark mode.
- The live site costs nothing to run while traffic is small, and AI keys never reach the browser.
