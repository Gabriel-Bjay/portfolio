# 05 Roadmap

Each stage ends with checks that say it is done. A stage starts only when the one before it is
done. All automatic checks (typecheck, lint, unit, build, browser and accessibility tests) pass
at the end of every stage.

## Stage 0: agree the documents
- Bjay reads these documents and answers the four decisions in the [README](README.md).
- Bjay generates the 3 Stitch mock-ups from the prompts written for 04.
- **Done when:** decisions are recorded in the README and a mock-up direction is picked.

## Stage 1: shared café data and the back office shell
- Twiga business profile: menu, suppliers, policies (moved from the chatbot), a year of
  generated sales, 4 to 6 sample supplier invoices with saved readings.
- Visitor workspace in the browser, with "Reset demo".
- `/demo` with the side menu and an overview built from the shared data.
- **Done when:** `/demo` shows Twiga's sales and spending figures, and the same numbers come out
  of unit tests on the profile and workspace.

## Stage 2: the tools join up
- Extractor opens on Twiga's supplier invoices; saving one writes it to the workspace.
- Dashboard opens on Twiga's data (no empty upload box) and gains spending and profit.
- Assistant answers from the shared Twiga policies and menu.
- "Use your own file" stays in each tool; "try another business" as decided.
- **Done when:** the joined browser test passes: save a sample invoice in the Extractor, then
  see it in the Dashboard's spending and in the overview.

## Stage 3: the new design
- Tool colour tokens, hero and section bands, figure tiles, larger product shots.
- Home page and the three service pages rebuilt to 04.
- Screenshots regenerated in light and dark at desktop and phone sizes.
- **Done when:** every page opens with a working tool or a large screenshot above the fold,
  passes contrast checks in both modes, and has no sideways scrolling at 390px.

## Stage 4: go live
- Hosting chosen (see 03, section 7), AI keys added by Bjay in the host's settings.
- Real FAQ terms added by Bjay.
- Preview link checked on a phone, then `main` updated.
- Fiverr gig gallery images made from the screenshots.
- **Done when:** the live address loads, uploads are read live, and the Fiverr gigs link to it.

## Later
- Owner questions about the numbers in the Assistant ("How much did we spend on milk this month?"),
  answered by code from the workspace, not guessed by the AI.
- PDF invoices, several invoices at once.
- A written "client version" case study (logins, database, delivery to Google Sheets or accounting tools).
