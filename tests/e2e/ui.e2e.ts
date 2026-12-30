import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import sharp from "sharp";
import { ContactMessage, QuoteRequest, Review, Service, StoredUpload } from "@/models";
import { ADMIN, assertSharedDatabase, BASE, quoteInput, randomIp } from "./helpers";

const PUBLIC = ["/", "/about", "/services", "/get-a-quote", "/reviews", "/pay-online", "/contact", "/privacy-policy"];
let browser: Browser;
const problems: string[] = [];

async function open(width: number, height = 850) {
  const context = await browser.newContext({ viewport: { width, height }, extraHTTPHeaders: { "x-real-ip": randomIp() }, reducedMotion: "reduce" });
  context.on("page", (page) => {
    page.on("pageerror", (error) => problems.push(`${page.url()} ${error.message}`));
    page.on("response", (response) => response.status() >= 500 && !response.url().endsWith("/api/quotes") && problems.push(`${response.status()} ${response.url()}`));
    page.on("console", (message) => message.type() === "error" && !/status of [45]\d\d/.test(message.text()) && problems.push(`${page.url()} ${message.text()}`));
  });
  return context;
}
async function signIn(context: BrowserContext) {
  const page = await context.newPage();
  await page.goto(`${BASE}/admin/login`);
  await page.getByLabel("Email address").fill(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin/dashboard");
  return page;
}
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

before(async () => {
  await assertSharedDatabase();
  browser = await chromium.launch();
});
after(async () => {
  await browser.close();
  await mongoose.disconnect();
});

describe("public website", { concurrency: true }, () => {
  it("fits every screen size with no broken images", async () => {
    await Promise.all(
      [320, 375, 430, 768, 1024, 1280, 1920].map(async (width) => {
        const context = await open(width);
        const page = await context.newPage();
        for (const path of PUBLIC) {
          await page.goto(BASE + path);
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 500) {
              scrollTo(0, y);
              await new Promise((resolve) => setTimeout(resolve, 25));
            }
          });
          await page.waitForFunction(() => [...document.images].every((image) => image.complete));
          assert.equal(await overflow(page), 0, `${path} at ${width}px`);
          assert.deepEqual(await page.evaluate(() => [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)), []);
        }
        await context.close();
      }),
    );
  });

  it("opens, uses and closes the mobile menu", async () => {
    const context = await open(390);
    const page = await context.newPage();
    await page.goto(BASE);
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("navigation", { name: "Mobile" });
    await menu.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "hidden");
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "detached" });
    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Services" }).click();
    await page.waitForURL("**/services");
    await menu.waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "");
    await context.close();
  });

  it("has only working links and opens quotes with the service selected", async () => {
    const context = await open(1280);
    const page = await context.newPage();
    const links = new Set<string>();
    for (const path of PUBLIC) {
      await page.goto(BASE + path);
      for (const href of await page.locator("a[href]").evaluateAll((items) => items.map((item) => (item as HTMLAnchorElement).href))) links.add(href);
    }
    for (const link of links) {
      if (/^(mailto|tel):/.test(link)) continue;
      const url = new URL(link);
      assert.equal(url.origin, BASE, link);
      const response = await fetch(url);
      assert.equal(response.status, 200, link);
      if (url.hash) assert.ok((await response.text()).includes(`id="${url.hash.slice(1)}"`), link);
    }
    await page.goto(`${BASE}/services`);
    await page.getByRole("link", { name: "Request SD Card" }).click();
    await page.waitForURL("**/get-a-quote?service=pre-programmed-sd-card");
    await page.getByLabel("Street address").waitFor();
    assert.equal(await page.getByLabel("Select service").inputValue(), "pre-programmed-sd-card");
    await page.goto(`${BASE}/get-a-quote?service=not-real`);
    assert.equal(await page.getByLabel("Select service").inputValue(), "");
    await context.close();
  });

  it("validates and submits an SD card quote", async () => {
    const context = await open(390);
    const page = await context.newPage();
    await page.goto(`${BASE}/get-a-quote?service=pre-programmed-sd-card`);
    await page.getByLabel("Street address").waitFor();
    await page.getByRole("button", { name: "Submit Quote Request" }).click();
    await page.getByText("Full name is required").waitFor();
    await page.waitForFunction(() => document.activeElement?.id === "quote-name");
    const marker = `UI Customer ${Date.now()}`;
    await page.getByLabel("Full name").fill(marker);
    await page.getByLabel("Email address").fill("ui@example.com");
    await page.getByLabel("Phone number").fill("(443) 555-0142");
    await page.getByLabel("Compatible scanner model").selectOption("BCD436HP");
    await page.getByLabel("State", { exact: false }).first().selectOption("Maryland");
    await page.locator("#quote-city").fill("Towson");
    await page.locator("#quote-counties").fill("Baltimore County");
    await page.locator("#ship-line1").fill("1 Test Street");
    await page.locator("#ship-city").fill("Towson");
    await page.locator("#ship-state").selectOption("Maryland");
    await page.locator("#ship-zip").fill("21204");
    await page.route("**/api/quotes", (route) => route.fulfill({ status: 500, contentType: "application/json", body: '{"success":false,"error":"Server problem"}' }));
    await page.getByRole("button", { name: "Submit Quote Request" }).click();
    await page.getByText("Server problem").waitFor();
    assert.equal(await page.getByText("Quote request received").count(), 0);
    await page.unroute("**/api/quotes");
    await page.getByRole("button", { name: "Submit Quote Request" }).dblclick();
    await page.getByText("Quote request received").waitFor();
    const saved = await QuoteRequest.find({ fullName: marker }).lean();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].sdCard?.scannerModel, "BCD436HP");
    await context.close();
  });

  it("submits a review with a star rating", async () => {
    const context = await open(390);
    const page = await context.newPage();
    await page.goto(`${BASE}/reviews`);
    const text = `Works well at home ${Date.now()}`;
    await page.getByRole("button", { name: "Submit Review" }).click();
    await page.getByText("Choose a rating").waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "radiogroup");
    await page.getByRole("radio", { name: "4 stars" }).check();
    await page.getByLabel("Your review").fill(text);
    await page.getByLabel("Name", { exact: false }).first().fill("UI Reviewer");
    await page.getByLabel("Email address").fill("ui@example.com");
    await page.getByRole("button", { name: "Submit Review" }).click();
    await page.getByText("Thank you for your review").waitFor();
    assert.equal((await Review.findOne({ text }).lean())?.rating, 4);
    await context.close();
  });

  it("submits the contact form", async () => {
    const context = await open(1280);
    const page = await context.newPage();
    await page.goto(`${BASE}/contact`);
    const subject = `UI message ${Date.now()}`;
    await page.getByLabel("Full name").fill("UI Person");
    await page.getByLabel("Email address").fill("not-an-email");
    await page.getByLabel("Subject").fill(subject);
    await page.getByLabel("Message").fill("Can you program my scanner?");
    await page.getByRole("button", { name: "Send Message" }).click();
    await page.getByText("Enter a valid email address").waitFor();
    await page.getByLabel("Email address").fill("ui@example.com");
    await page.getByRole("button", { name: "Send Message" }).click();
    await page.getByText("Message sent").waitFor();
    assert.equal(await ContactMessage.countDocuments({ subject }), 1);
    await context.close();
  });
});

describe("admin dashboard", () => {
  it("fits phones, tablets and desktops", async () => {
    await QuoteRequest.deleteMany({ fullName: /^Paged/ });
    await QuoteRequest.insertMany(Array.from({ length: 18 }, (_, index) => ({ ...quoteInput({ fullName: `Paged ${index}` }), reference: `PQ-UI${Date.now()}${index}`, serviceSlug: "scanner-programming", serviceName: "Scanner Programming", requestType: "programming" })));
    const quote = await QuoteRequest.findOne().lean();
    const service = await Service.findOne().lean();
    for (const width of [360, 820, 1440]) {
      const context = await open(width);
      const page = await signIn(context);
      for (const path of ["dashboard", "quotes", `quotes/${quote?._id}`, "messages", "services", `services/${service?._id}`, "products", "products/new", "gallery", "pages", "pages/home", "settings"]) {
        await page.goto(`${BASE}/admin/${path}`);
        assert.ok((await overflow(page)) <= 0, `${path} at ${width}px`);
      }
      await context.close();
    }
  });

  it("searches, pages, updates and deletes a quote", async () => {
    const context = await open(1280);
    const page = await signIn(context);
    await page.goto(`${BASE}/admin/quotes`);
    await page.getByRole("searchbox").fill("Paged");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByText("page 1 of 2").waitFor();
    await page.getByRole("link", { name: "Next page" }).click();
    await page.getByText("page 2 of 2").waitFor();
    await page.getByRole("link", { name: /^Paged/ }).first().click();
    await page.getByLabel("Final quoted price").fill("65.50");
    await page.getByLabel("Private notes").fill("Called customer");
    await page.locator("#status").selectOption("quote_sent");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByText("Quote updated.").waitFor();
    const id = page.url().split("/").pop();
    const saved = await QuoteRequest.findById(id).lean();
    assert.deepEqual([saved?.status, saved?.quotedPriceCents, saved?.adminNotes], ["quote_sent", 6550, "Called customer"]);
    await page.getByRole("button", { name: "Mark completed" }).click();
    await page.getByText("Marked as completed.").waitFor();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Cancel" }).click();
    assert.ok(await QuoteRequest.exists({ _id: id }));
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await page.waitForURL("**/admin/quotes");
    assert.equal(await QuoteRequest.exists({ _id: id }), null);
    await context.close();
  });

  it("creates a service with an uploaded image, replaces it, and deletes it", async () => {
    const context = await open(1280);
    const page = await signIn(context);
    // Noise does not compress, which makes this larger than the 4.5MB hosting limit.
    const noise = (size: number) => sharp({ create: { width: size, height: size, channels: 3, background: "#888", noise: { type: "gaussian", mean: 128, sigma: 40 } } }).png().toBuffer();
    const large = await noise(1500);
    assert.ok(large.length > 4.5 * 1024 * 1024 && large.length < 8 * 1024 * 1024, String(large.length));
    await page.goto(`${BASE}/admin/services/new`);
    await page.getByLabel("Service name").fill("Browser Made Service");
    assert.equal(await page.getByLabel("URL slug").inputValue(), "browser-made-service");
    await page.getByLabel("Short description").fill("Short text");
    await page.getByLabel("Full description").fill("Long text");
    await page.locator("#image").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await page.getByText("Choose a JPEG, PNG, WebP or AVIF image.").waitFor();
    await page.locator("#image").setInputFiles({ name: "large.png", mimeType: "image/png", buffer: large });
    await page.getByRole("button", { name: "Replace image" }).waitFor();
    await page.getByRole("button", { name: "Create service" }).click();
    await page.getByText("Enter a price or choose Request a quote").waitFor();
    await page.getByLabel("Price (USD)").fill("45");
    await page.getByRole("button", { name: "Create service" }).click();
    await page.waitForURL("**/admin/services");
    const first = await Service.findOne({ slug: "browser-made-service" }).lean();
    assert.match(first?.image ?? "", /^\/api\/uploads\/products\/large-/);
    const stored = await StoredUpload.findOne({ filename: first?.image.split("/").pop() }).select("size").lean();
    assert.ok((stored?.size ?? Infinity) < 4.2 * 1024 * 1024, "resized before upload");

    await page.getByRole("link", { name: /Browser Made Service/ }).click();
    await page.locator("#image").setInputFiles({ name: "small.png", mimeType: "image/png", buffer: await noise(60) });
    await page.waitForFunction(() => document.querySelector('img[src*="/small-"]'));
    assert.ok(await StoredUpload.exists({ _id: stored?._id }), "old image stays until the form is saved");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByText("Service saved.").waitFor();
    assert.equal(await StoredUpload.exists({ _id: stored?._id }), null);
    await page.goto(`${BASE}/services#browser-made-service`);
    await page.locator("#browser-made-service img").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => (document.querySelector("#browser-made-service img") as HTMLImageElement).naturalWidth > 0);
    await page.goto(`${BASE}/admin/services/${first?._id}`);
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await page.waitForURL("**/admin/services");
    assert.equal(await StoredUpload.countDocuments({ filename: /^small-/ }), 0);
    await context.close();
  });

  it("marks messages read, edits page text, manages the gallery, and signs out", async () => {
    const context = await open(1280);
    const page = await signIn(context);
    const message = await ContactMessage.create({ submissionId: crypto.randomUUID(), fullName: "Reader", email: "r@example.com", subject: "Unread note", message: "Hello there" });
    await page.goto(`${BASE}/admin/messages/${message._id}`);
    await page.getByRole("button", { name: "Mark unread" }).click();
    await page.getByText("Marked as unread.").waitFor();
    assert.equal((await ContactMessage.findById(message._id).lean())?.read, false);

    await page.goto(`${BASE}/admin/pages/shared`);
    const heading = page.locator("#ctaHeading");
    const original = await heading.inputValue();
    for (const value of ["Edited From Browser", original]) {
      await heading.fill(value);
      const saved = page.waitForResponse((response) => response.url().includes("/api/admin/pages/shared"));
      await page.getByRole("button", { name: "Save changes" }).click();
      assert.equal((await saved).status(), 200);
      assert.ok((await (await fetch(BASE)).text()).includes(value));
    }

    await page.goto(`${BASE}/admin/gallery`, { waitUntil: "networkidle" });
    await StoredUpload.deleteMany({ filename: /^work-/ });
    await page.locator("#gallery-new").setInputFiles({ name: "work.png", mimeType: "image/png", buffer: await sharp({ create: { width: 60, height: 40, channels: 3, background: "#123457" } }).png().toBuffer() });
    await page.getByRole("button", { name: "Replace image" }).waitFor();
    await page.locator("#alt-new").fill("Programming bench");
    await page.getByRole("button", { name: "Add image" }).click();
    await page.getByRole("button", { name: "Unpublish" }).click();
    await page.getByRole("button", { name: "Publish", exact: true }).waitFor();
    await page.getByRole("button", { name: "Remove", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
    await page.getByText("No gallery images yet").waitFor();
    assert.equal(await StoredUpload.countDocuments({ filename: /^work-/ }), 0);

    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL("**/admin/login");
    await page.goto(`${BASE}/admin/dashboard`);
    await page.waitForURL("**/admin/login");
    await context.close();
  });

  it("produced no console or hydration errors", () => assert.deepEqual(problems, []));
});
