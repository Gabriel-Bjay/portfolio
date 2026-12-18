# Twiga Back Office: system documents

These documents describe what this site is, what it should become, and how it will be built.
They come first: the site is restructured only after they are agreed.

| Document | What it answers |
| --- | --- |
| [01 Product brief](01-product-brief.md) | What we are building, for whom, and what is in and out of scope |
| [02 Current state](02-current-state.md) | What exists today, so the restructure is a clear change list |
| [03 System design](03-system-design.md) | How the parts fit together: shared data, modules, hosting, security |
| [04 Design direction](04-design-direction.md) | How it should look and feel: colour, product shots, page layouts |
| [05 Roadmap](05-roadmap.md) | The build stages, each with checks that say when it is done |

Feature notes for each tool stay where they are: [chatbot](../features/chatbot.md),
[extractor](../features/extractor.md), [dashboard](../features/dashboard.md).

## Agreed so far (2026-12-18)
- **One business runs through everything:** Twiga Brew Café, a fictional café in Nairobi.
- **Look:** bold colour and large product screenshots, not white pages of text.
- **Audience:** small business owners looking to hire on Fiverr come first.
- **Format:** these Markdown files are the source; a Word copy is made from them for reading and sharing.

## Decisions still needed
Each is explained, with a recommendation, in the document named.

1. **Where the café's data lives in the demo** (03, section 4): in the visitor's browser
   (recommended) or in a shared online database.
2. **What happens to the other sample businesses** (01, section 5): keep them as "try another
   business" examples, or remove them.
3. **Hosting** (03, section 7): Vercel's free plan is for non-commercial use only, and this site
   advertises paid work. Pick a paid plan, or another free host whose terms allow it.
4. **One app or separate pages** (03, section 3): a single back office app with a side menu
   (recommended), with each service keeping its own short sales page.
