import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The page works fully offline: the two samples come with saved readings. Live reading of an
// upload needs an AI key, so those tests replace /api/extract with canned answers.

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  // axe's own message names the measured colours and ratio, which a bare selector hides.
  const describe = (n: (typeof results.violations)[number]["nodes"][number]) =>
    `${n.target.join(" ")}${n.any[0] ? ` (${n.any[0].message})` : ""}`;
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map(describe).join(", ")}`)).toEqual([]);
}

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

// An 8×8 white PNG: enough for the browser to decode and shrink before "sending".
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAD0lEQVR4nGP4jwMwDC0JALoev0Ewkwr8AAAAAElFTkSuQmCC",
  "base64",
);

const LIVE_EXTRACTION = {
  documentType: "receipt",
  supplier: "Corner Hardware",
  documentNumber: "R-1001",
  issueDate: "2026-12-10",
  dueDate: null,
  currency: "USD",
  subtotal: null,
  taxRate: null,
  tax: null,
  total: 42.5,
  lineItems: [],
};

/** Says uploads can be read, and answers a POST with `reply` (or the canned extraction). */
async function mockLive(page: Page, reply?: { status: number; body: unknown }) {
  let posts = 0;
  await page.route("**/api/extract", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { live: true } });
    posts += 1;
    return route.fulfill({
      status: reply?.status ?? 200,
      json: reply?.body ?? { extraction: LIVE_EXTRACTION, reader: "groq" },
    });
  });
  return { posts: () => posts };
}

async function openPage(page: Page) {
  await page.goto("/extractor");
  await expect(page.getByRole("heading", { level: 1, name: "Document Data Extractor" })).toBeVisible();
}

const uploadInput = (page: Page) => page.locator('input[type="file"]');
// Next.js adds its own empty role="alert" for route announcements, so match ours by its text box.
const errorBox = (page: Page) => page.locator('p[role="alert"]');

test.describe("extractor page", () => {
  test("loads cleanly in light and dark mode", async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await openPage(page);
    await expect(page.getByText("Saved reading of this sample")).toBeVisible();
    await expect(page.getByText("Fictional document made for this demo.", { exact: false })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await expectNoAxeViolations(page);
    expect(errors).toEqual([]);
  });

  test("flags the misread due date, and the fixed invoice can be added", async ({ page }) => {
    await openPage(page);
    const add = page.getByRole("button", { name: "Add to spreadsheet" });
    await expect(page.getByText("1 item to check")).toBeVisible();
    await expect(page.getByText("Please check: Due date is before the invoice date.")).toBeVisible();
    await expect(add).toBeDisabled();

    await page.getByLabel("Due date", { exact: true }).fill("2027-01-04");
    await expect(page.getByText("All checks passed")).toBeVisible();
    await add.click();
    await expect(page.getByText("Added to your spreadsheet below.")).toBeVisible();
    const row = page.getByRole("row", { name: /Northgate Fuel Supplies Ltd/ });
    await expect(row).toContainText("NGF-2026-8842");
    await expect(row).toContainText("1,224.00");

    // Adding the same document again updates its row instead of making a second one.
    await add.click();
    await expect(page.getByText("Updated this document in your spreadsheet.")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Your spreadsheet \(1 document\)/ })).toBeVisible();
  });

  test("the mobile money receipt passes every check", async ({ page }) => {
    await openPage(page);
    await page.getByRole("button", { name: "Sample mobile money receipt (Kenya)" }).click();
    await expect(page.getByRole("button", { name: "Sample mobile money receipt (Kenya)" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("All checks passed")).toBeVisible();
    await expect(page.getByLabel("Supplier")).toHaveValue("Mama Njeri Groceries");
    await expect(page.getByRole("button", { name: "Add to spreadsheet" })).toBeEnabled();
  });

  test("editing a field lights up the same spot on the paper", async ({ page }) => {
    await openPage(page);
    const spot = page.locator('[data-field="total"]');
    await expect(spot).not.toHaveClass(/ring-2/);
    await page.getByLabel("Total", { exact: true }).focus();
    await expect(spot).toHaveClass(/ring-2/);
    await page.getByLabel("Total", { exact: true }).blur();
    await expect(spot).not.toHaveClass(/ring-2/);
  });

  test("downloads the documents and line items as CSV", async ({ page }) => {
    await openPage(page);
    await page.getByLabel("Due date", { exact: true }).fill("2027-01-04");
    await page.getByRole("button", { name: "Add to spreadsheet" }).click();

    const [documents] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download documents CSV" }).click(),
    ]);
    expect(documents.suggestedFilename()).toBe("documents.csv");
    const docText = await readFile(await documents.path(), "utf8");
    expect(docText).toContain("Type,Supplier,Number,Issue date,Due date");
    expect(docText).toContain("Northgate Fuel Supplies Ltd,NGF-2026-8842,2026-12-04,2027-01-04,GBP,1020,20,204,1224,4");

    const [lines] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download line items CSV" }).click(),
    ]);
    const lineText = await readFile(await lines.path(), "utf8");
    expect(lineText.trim().split(/\r?\n/)).toHaveLength(5); // header + 4 lines
    expect(lineText).toContain("Diesel, bulk delivery (litres)");

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.getByRole("heading", { name: /Your spreadsheet \(0 documents\)/ })).toBeVisible();
  });

  test("upload is switched off when no AI key is set", async ({ page }) => {
    await page.route("**/api/extract", (route) => route.fulfill({ json: { live: false } }));
    await openPage(page);
    await expect(page.getByText("Reading your own files is switched off on this copy of the demo.")).toBeVisible();
    await expect(uploadInput(page)).toBeDisabled();
  });

  test("reads an uploaded image when live", async ({ page }) => {
    const api = await mockLive(page);
    await openPage(page);
    await expect(page.getByText("This site doesn't save your files.")).toBeVisible();
    await uploadInput(page).setInputFiles({ name: "receipt.png", mimeType: "image/png", buffer: TINY_PNG });

    await expect(page.getByText("Read live by AI")).toBeVisible();
    await expect(page.getByLabel("Supplier")).toHaveValue("Corner Hardware");
    await expect(page.getByRole("img", { name: "Your uploaded document" })).toBeVisible();
    await expect(page.getByText("Your own document")).toBeVisible();
    expect(api.posts()).toBe(1);
  });

  test("shows the server's message when a reading fails", async ({ page }) => {
    await mockLive(page, { status: 422, body: { error: "This doesn't look like an invoice or receipt." } });
    await openPage(page);
    await expect(page.getByText("This site doesn't save your files.")).toBeVisible();
    await uploadInput(page).setInputFiles({ name: "cat.png", mimeType: "image/png", buffer: TINY_PNG });

    await expect(errorBox(page)).toHaveText("This doesn't look like an invoice or receipt.");
    await page.getByRole("button", { name: "Show the sample invoice" }).click();
    await expect(page.getByText("Saved reading of this sample")).toBeVisible();
  });

  test("explains that PDFs need a screenshot, without calling the server", async ({ page }) => {
    const api = await mockLive(page);
    await openPage(page);
    await expect(page.getByText("This site doesn't save your files.")).toBeVisible();
    await uploadInput(page).setInputFiles({
      name: "invoice.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n"),
    });
    await expect(errorBox(page)).toContainText("PDFs aren't supported in this demo yet.");
    expect(api.posts()).toBe(0);
  });

  test("has no horizontal scroll on a 390px phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openPage(page);
    await page.getByLabel("Due date", { exact: true }).fill("2027-01-04");
    await page.getByRole("button", { name: "Add to spreadsheet" }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
