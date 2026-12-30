import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import sharp from "sharp";
import { ContactMessage, GalleryImage, Product, QuoteRequest, Review, Service, StoredUpload } from "@/models";
import { assertSharedDatabase, BASE, login, post, quoteInput, randomIp, startSmtp, until } from "./helpers";

let admin: Awaited<ReturnType<typeof login>>;
const page = async (path: string) => (await fetch(BASE + path)).text();
const image = (format: "png" | "jpeg" | "webp" | "avif", color = "#C83A3A") => sharp({ create: { width: 40, height: 30, channels: 3, background: color } })[format]().toBuffer();

async function upload(data: Buffer, type: string, name = "Radio Photo.png", folder = "misc") {
  const form = new FormData();
  form.set("file", new File([new Uint8Array(data)], name, { type }));
  form.set("folder", folder);
  return admin.call("POST", "/api/upload", form);
}
const uploadUrl = async (color: string, folder = "misc") => {
  const response = await upload(await image("png", color), "image/png", "photo.png", folder);
  assert.equal(response.status, 201);
  return ((await response.json()) as { url: string }).url;
};
const stored = (url: string) => StoredUpload.exists({ filename: url.split("/").pop() });

before(async () => {
  await assertSharedDatabase();
  admin = await login();
});
after(() => mongoose.disconnect());

describe("access control", () => {
  it("rejects every admin endpoint without a session", async () => {
    const id = "a".repeat(24);
    const routes: [string, string][] = [
      ["POST", "/api/upload"], ["DELETE", "/api/upload"], ["POST", "/api/admin/services"], ["PATCH", `/api/admin/services/${id}`], ["DELETE", `/api/admin/services/${id}`],
      ["POST", "/api/admin/products"], ["PATCH", `/api/admin/products/${id}`], ["DELETE", `/api/admin/products/${id}`], ["PATCH", `/api/admin/quotes/${id}`],
      ["DELETE", `/api/admin/quotes/${id}`], ["POST", `/api/admin/quotes/${id}/notify`], ["GET", "/api/admin/quotes/export"], ["PATCH", `/api/admin/messages/${id}`],
      ["DELETE", `/api/admin/messages/${id}`], ["POST", `/api/admin/messages/${id}/notify`], ["POST", "/api/admin/gallery"], ["PATCH", `/api/admin/gallery/${id}`],
      ["DELETE", `/api/admin/gallery/${id}`], ["POST", "/api/admin/gallery/order"], ["PUT", "/api/admin/pages/home"], ["PUT", "/api/admin/settings"], ["PATCH", `/api/admin/reviews/${id}`], ["DELETE", `/api/admin/reviews/${id}`],
      ["POST", "/api/admin/auth/password"], ["POST", "/api/admin/auth/logout"],
    ];
    for (const cookie of ["", "potts_admin_session=forged-token-value"]) {
      for (const [method, path] of routes) {
        const response = await fetch(BASE + path, { method, headers: { cookie } });
        assert.equal(response.status, 401, `${method} ${path}`);
      }
    }
  });
  it("redirects admin pages to sign in, including with a forged cookie", async () => {
    for (const path of ["dashboard", "quotes", "messages", "services", "products", "gallery", "pages", "settings"]) {
      const bare = await fetch(`${BASE}/admin/${path}`, { redirect: "manual" });
      assert.equal(new URL(bare.headers.get("location") ?? "", BASE).pathname, "/admin/login");
      const forged = await fetch(`${BASE}/admin/${path}`, { redirect: "manual", headers: { cookie: "potts_admin_session=forged" } });
      const body = await forged.text();
      assert.ok(forged.status === 307 || body.includes("/admin/login"), path);
      assert.ok(!body.includes("csrfToken"), path);
    }
  });
  it("sets a protected cookie and requires the CSRF token and same origin", async () => {
    assert.match(admin.setCookie, /HttpOnly/i);
    assert.match(admin.setCookie, /SameSite=lax/i);
    const body = JSON.stringify({ ids: ["a".repeat(24)] });
    const noToken = await fetch(`${BASE}/api/admin/gallery/order`, { method: "POST", headers: { cookie: admin.cookie }, body });
    assert.equal(noToken.status, 403);
    const crossSite = await fetch(`${BASE}/api/admin/gallery/order`, { method: "POST", headers: { cookie: admin.cookie, "x-csrf-token": admin.csrf, origin: "https://evil.example" }, body });
    assert.equal(crossSite.status, 403);
  });
  it("rejects bad credentials and limits repeated attempts", async () => {
    const headers = { "x-real-ip": randomIp() };
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 11; attempt++) statuses.push((await post("/api/admin/auth/login", { email: "nobody@example.com", password: "wrong" }, headers)).status);
    assert.deepEqual([...new Set(statuses.slice(0, 10))], [401]);
    assert.equal(statuses[10], 429);
  });
  it("ends the session on sign out", async () => {
    const session = await login();
    assert.equal((await session.call("POST", "/api/admin/auth/logout")).status, 200);
    assert.equal((await session.call("GET", "/api/admin/quotes/export")).status, 401);
  });
});

describe("quote requests", () => {
  it("stores a request once, even when it is retried", async () => {
    const input = quoteInput();
    const first = await post("/api/quotes", input);
    assert.equal(first.status, 201);
    const { reference } = (await first.json()) as { reference: string };
    const retry = await post("/api/quotes", input);
    assert.equal(((await retry.json()) as { reference: string }).reference, reference);
    const saved = await QuoteRequest.find({ submissionId: input.submissionId }).lean();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].status, "new");
    assert.equal(saved[0].serviceName, "Scanner Programming");
  });
  it("stores SD card details and checks compatibility", async () => {
    const sdCard = { scannerModel: "HomePatrol-2", quantity: "2", addressLine1: "1 Test St", addressLine2: "", city: "Towson", state: "Maryland", zip: "21204" };
    const good = quoteInput({ service: "pre-programmed-sd-card", deviceBrand: "", deviceModel: "", sdCard });
    assert.equal((await post("/api/quotes", good)).status, 201);
    assert.equal((await QuoteRequest.findOne({ submissionId: good.submissionId }).lean())?.sdCard?.quantity, 2);
    const bad = await post("/api/quotes", quoteInput({ service: "pre-programmed-sd-card", sdCard: { ...sdCard, scannerModel: "Other" } }));
    assert.equal(bad.status, 422);
    // The server decides which fields apply, whatever type the browser claims.
    assert.equal((await post("/api/quotes", quoteInput({ service: "pre-programmed-sd-card", requestType: "other" }))).status, 422);
  });
  it("rejects invalid, automated, cross-site and oversized submissions", async () => {
    const count = await QuoteRequest.countDocuments();
    assert.equal((await post("/api/quotes", quoteInput({ email: { $gt: "" } }))).status, 422);
    assert.equal((await post("/api/quotes", quoteInput({ service: "made-up" }))).status, 422);
    assert.equal((await post("/api/quotes", quoteInput({ companyWebsite: "spam" }))).status, 400);
    assert.equal((await post("/api/quotes", quoteInput(), { origin: "https://evil.example" })).status, 403);
    assert.equal((await post("/api/quotes", quoteInput({ notes: "x".repeat(120_000) }))).status, 413);
    assert.equal(await QuoteRequest.countDocuments(), count);
  });
  it("limits repeated submissions from one address", async () => {
    const headers = { "x-real-ip": randomIp() };
    let status = 0;
    for (let attempt = 0; attempt < 7; attempt++) status = (await post("/api/quotes", quoteInput({ fullName: "Limited" }), headers)).status;
    assert.equal(status, 429);
  });
  it("can be updated, filtered, exported and deleted", async () => {
    const input = quoteInput({ fullName: "=Formula Person", city: "Exportville" });
    await post("/api/quotes", input);
    const id = String((await QuoteRequest.findOne({ submissionId: input.submissionId }).lean())?._id);
    assert.equal((await admin.call("PATCH", `/api/admin/quotes/${id}`, { status: "quote_sent", quotedPriceCents: 6550, adminNotes: "Call first" })).status, 200);
    assert.equal((await admin.call("PATCH", `/api/admin/quotes/${id}`, { status: "invented" })).status, 422);
    const csv = await (await admin.call("GET", "/api/admin/quotes/export?q=exportville&status=quote_sent")).text();
    assert.equal(csv.trim().split("\r\n").length, 2);
    assert.match(csv, /"'=Formula Person"/);
    assert.match(csv, /"65.5"/);
    const list = await (await admin.call("GET", "/admin/quotes?q=Exportville&status=new")).text();
    assert.ok(list.includes("No quote requests found"));
    assert.equal((await admin.call("DELETE", `/api/admin/quotes/${id}`)).status, 200);
    assert.equal(await QuoteRequest.countDocuments({ _id: id }), 0);
  });
});

describe("contact messages and email", () => {
  it("saves the message, records failed delivery, then resends", async () => {
    const message = { submissionId: randomUUID(), fullName: "Mail Test", email: "mail@example.com", phone: "", subject: "Question", message: "Does this <b>work</b>?" };
    assert.equal((await post("/api/contact", message)).status, 201);
    const failed = await until(() => ContactMessage.findOne({ submissionId: message.submissionId, emailStatus: "failed" }).lean(), "failed status");
    const smtp = await startSmtp(2525);
    try {
      const resend = await admin.call("POST", `/api/admin/messages/${failed._id}/notify`);
      assert.equal(((await resend.json()) as { emailStatus: string }).emailStatus, "sent");
      const input = quoteInput({ fullName: "Notify Me" });
      await post("/api/quotes", input);
      await until(() => QuoteRequest.exists({ submissionId: input.submissionId, emailStatus: "sent" }), "sent status");
      assert.equal(smtp.messages.length, 2);
      assert.match(smtp.messages[0], /Reply-To: mail@example\.com/i);
      assert.ok(!smtp.messages[0].includes("<b>work</b></td>"));
      assert.match(smtp.messages[1], /Subject: New quote request PQ-/);
    } finally {
      await smtp.stop();
    }
  });
});

describe("image uploads", () => {
  it("stores and serves each supported format", async () => {
    for (const format of ["png", "jpeg", "webp", "avif"] as const) {
      const data = await image(format);
      const response = await upload(data, `image/${format}`, `Radio Photo.${format}`, "gallery");
      assert.equal(response.status, 201, format);
      const body = (await response.json()) as { success: boolean; url: string; filename: string; size: number; folder: string };
      assert.deepEqual([body.success, body.folder, body.size], [true, "gallery", data.length]);
      const served = await fetch(BASE + body.url);
      assert.equal(served.headers.get("content-type"), `image/${format}`);
      assert.equal(served.headers.get("content-length"), String(data.length));
      assert.equal(served.headers.get("x-content-type-options"), "nosniff");
      assert.match(served.headers.get("cache-control") ?? "", /max-age=31536000, immutable/);
      assert.ok(Buffer.from(await served.arrayBuffer()).equals(data));
      assert.equal((await admin.call("DELETE", "/api/upload", { url: body.url })).status, 200);
      assert.equal((await fetch(BASE + body.url)).status, 404);
    }
  });
  it("rejects disguised, unsafe, oversized and misplaced files", async () => {
    const png = await image("png");
    assert.equal((await upload(Buffer.from("MZ this is not an image at all"), "image/png")).status, 415);
    assert.equal((await upload(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), "image/svg+xml", "a.svg")).status, 415);
    assert.equal((await upload(png, "image/jpeg")).status, 415);
    assert.equal((await upload(png.subarray(0, 20), "image/png")).status, 415);
    assert.equal((await upload(png, "image/png", "a.png", "../secrets")).status, 400);
    assert.equal((await upload(Buffer.concat([png, Buffer.alloc(8 * 1024 * 1024)]), "image/png")).status, 413);
  });
  it("rejects unexpected paths", async () => {
    for (const path of ["misc/..%2f..%2fpackage.json", "misc/%2e%2e%2fsecret.png", "private/a.png", "misc/missing.png", "misc/a%00.png"]) {
      assert.ok([400, 404].includes((await fetch(`${BASE}/api/uploads/${path}`)).status), path);
    }
  });
  it("deletes a replaced image only after nothing uses it", async () => {
    const [first, second] = [await uploadUrl("#111111", "gallery"), await uploadUrl("#222222", "gallery")];
    const create = async () => ((await (await admin.call("POST", "/api/admin/gallery", { url: first, alt: "Test radio", caption: "" })).json()) as { id: string }).id;
    const [one, two] = [await create(), await create()];
    await admin.call("PATCH", `/api/admin/gallery/${one}`, { url: second });
    assert.ok(await stored(first), "still used by the other image");
    await admin.call("DELETE", `/api/admin/gallery/${two}`);
    assert.equal(await stored(first), null);
    await admin.call("DELETE", "/api/upload", { url: second });
    assert.ok(await stored(second), "an image in use cannot be discarded");
    assert.ok((await page("/about")).includes("Test radio"));
    await admin.call("PATCH", `/api/admin/gallery/${one}`, { published: false });
    assert.ok(!(await page("/about")).includes("Test radio"));
    await admin.call("DELETE", `/api/admin/gallery/${one}`);
    assert.equal(await stored(second), null);
  });
  it("clears abandoned uploads after a day and keeps everything else", async () => {
    const [abandoned, recent, used] = [await uploadUrl("#551111"), await uploadUrl("#552222"), await uploadUrl("#553333", "gallery")];
    const { id } = (await (await admin.call("POST", "/api/admin/gallery", { url: used, alt: "Kept", caption: "" })).json()) as { id: string };
    const old = new Date(Date.now() - 25 * 3600_000);
    await StoredUpload.collection.updateMany({ filename: { $in: [abandoned, used].map((url) => url.split("/").pop() ?? "") } }, { $set: { createdAt: old } });
    const trigger = await uploadUrl("#554444");
    await until(async () => !(await stored(abandoned)), "cleanup");
    assert.ok((await stored(recent)) && (await stored(used)));
    await admin.call("DELETE", `/api/admin/gallery/${id}`);
    for (const url of [recent, trigger]) await admin.call("DELETE", "/api/upload", { url });
  });
  it("saves gallery order", async () => {
    const ids: string[] = [];
    for (const alt of ["Order A", "Order B"]) ids.push(((await (await admin.call("POST", "/api/admin/gallery", { url: "/images/workstation.webp", alt, caption: "" })).json()) as { id: string }).id);
    await admin.call("POST", "/api/admin/gallery/order", { ids: [ids[1], ids[0]] });
    const sorted = await GalleryImage.find({ _id: { $in: ids } }).sort({ order: 1 }).lean();
    assert.deepEqual(sorted.map((item) => item.alt), ["Order B", "Order A"]);
    for (const id of ids) await admin.call("DELETE", `/api/admin/gallery/${id}`);
  });
});

describe("content management updates the live site", () => {
  it("creates, edits and deletes a service", async () => {
    const service = {
      name: "Test Service", slug: "test-service", shortDescription: "Short", description: "Full text", pricingType: "fixed", priceCents: 1999, image: await uploadUrl("#333333", "products"),
      features: ["One"], compatibility: [], includedItems: [], notice: "", requestType: "other", order: 9, active: true, featured: false,
    };
    const created = await admin.call("POST", "/api/admin/services", service);
    assert.equal(created.status, 201);
    const { id } = (await created.json()) as { id: string };
    assert.ok((await page("/services")).includes("$19.99"));
    assert.ok((await page("/get-a-quote")).includes("Test Service"));
    assert.equal((await admin.call("POST", "/api/admin/services", service)).status, 409);
    await admin.call("PATCH", `/api/admin/services/${id}`, { ...service, active: false });
    assert.ok(!(await page("/services")).includes("Test Service"));
    assert.equal((await post("/api/quotes", quoteInput({ service: "test-service" }))).status, 422);
    assert.equal((await admin.call("DELETE", `/api/admin/services/${id}`)).status, 200);
    assert.equal(await Service.countDocuments({ slug: "test-service" }), 0);
    assert.equal(await stored(service.image), null);
  });
  it("creates, edits and deletes products, and uses the linked price", async () => {
    const original = await Product.findOne({ slug: "pre-programmed-sd-card" }).lean();
    assert.ok(original);
    const { title, slug, description, priceCents, images, compatibility, availability, stockQuantity, serviceSlug, published } = original;
    const body = { title, slug, description, priceCents, images, compatibility, availability, stockQuantity, serviceSlug, published };
    await admin.call("PATCH", `/api/admin/products/${original._id}`, { ...body, priceCents: 3350, availability: "in_stock", stockQuantity: 0 });
    assert.ok((await page("/")).includes("$33.50"));
    assert.ok((await page("/services")).includes("Currently out of stock"));
    await admin.call("PATCH", `/api/admin/products/${original._id}`, body);
    assert.ok(!(await page("/")).includes("$33.50"));
    const created = (await (await admin.call("POST", "/api/admin/products", { ...body, slug: "second", serviceSlug: "", published: false })).json()) as { id: string };
    assert.equal((await admin.call("DELETE", `/api/admin/products/${created.id}`)).status, 200);
  });
  it("saves page content and swaps images safely", async () => {
    const { defaultSettings } = await import("@/lib/content/defaults");
    const { mergePageData } = await import("@/lib/content/definitions");
    const home = mergePageData("home", null);
    const hero = await uploadUrl("#444444", "pages");
    assert.equal((await admin.call("PUT", "/api/admin/pages/home", { ...home, heroHeading: "Changed <Heading>", heroImageDesktop: hero })).status, 200);
    const html = await page("/");
    assert.ok(html.includes("Changed &lt;Heading&gt;"));
    assert.ok(html.includes(encodeURIComponent(hero)));
    assert.equal((await admin.call("PUT", "/api/admin/pages/home", { ...home, heroHeading: "" })).status, 422);
    assert.equal((await admin.call("PUT", "/api/admin/pages/home", { ...home, heroImageDesktop: "https://evil.example/x.png" })).status, 422);
    await admin.call("PUT", "/api/admin/pages/home", { ...home, heroImageDesktop: "" });
    assert.equal(await stored(hero), null);
    assert.ok((await page("/")).includes("hero-desktop.webp"));
    await admin.call("PUT", "/api/admin/settings", { ...defaultSettings, phone: "443-555-0199" });
    assert.ok((await page("/contact")).includes("443-555-0199"));
    await admin.call("PUT", "/api/admin/settings", defaultSettings);
    assert.ok(!(await page("/contact")).includes("443-555-0199"));
  });
});

describe("customer reviews", () => {
  const input = (overrides: object = {}) => ({ submissionId: randomUUID(), name: "Review Person", email: "private-reviewer@example.com", location: "Towson, Maryland", rating: "4", text: `Clear setup ${randomUUID()}`, ...overrides });
  it("stays private until published, never shows the email, and can be hidden and deleted", async () => {
    const review = input({ status: "published" });
    assert.equal((await post("/api/reviews", review)).status, 201);
    assert.equal((await post("/api/reviews", review)).status, 201);
    const saved = await Review.find({ submissionId: review.submissionId }).lean();
    assert.deepEqual([saved.length, saved[0].status, saved[0].rating], [1, "pending", 4]);
    const url = `/api/admin/reviews/${saved[0]._id}`;
    assert.ok(!(await page("/reviews")).includes(review.text));
    assert.ok((await (await admin.call("GET", "/admin/reviews?status=pending")).text()).includes(review.text));
    assert.equal((await admin.call("PATCH", url, { status: "invented" })).status, 422);
    assert.equal((await admin.call("PATCH", url, { status: "published", text: "Changed" })).status, 200);
    for (const path of ["/", "/reviews"]) {
      const html = await page(path);
      assert.ok(html.includes(review.text), path);
      assert.ok(!html.includes("private-reviewer"), path);
    }
    assert.equal((await admin.call("PATCH", url, { status: "hidden" })).status, 200);
    assert.ok(!(await page("/reviews")).includes(review.text));
    assert.equal((await admin.call("DELETE", url)).status, 200);
    assert.equal(await Review.countDocuments({ _id: saved[0]._id }), 0);
  });
  it("rejects invalid, automated and repeated reviews", async () => {
    for (const bad of [{ rating: "" }, { rating: "6" }, { rating: "4.5" }, { text: "Short" }, { email: "nope" }]) assert.equal((await post("/api/reviews", input(bad))).status, 422, JSON.stringify(bad));
    assert.equal((await post("/api/reviews", input({ companyWebsite: "spam" }))).status, 400);
    const headers = { "x-real-ip": randomIp() };
    let status = 0;
    for (let attempt = 0; attempt < 5; attempt++) status = (await post("/api/reviews", input({ name: "Limited" }), headers)).status;
    assert.equal(status, 429);
  });
});

describe("online payment link", () => {
  it("shows the payment button only when a safe link is saved", async () => {
    const { defaultSettings } = await import("@/lib/content/defaults");
    const paymentUrl = "https://buy.stripe.com/test_example";
    assert.ok((await page("/pay-online")).includes("payment instructions"));
    for (const bad of ["http://pay.example.com", "javascript:alert(1)", "pay me"]) assert.equal((await admin.call("PUT", "/api/admin/settings", { ...defaultSettings, paymentUrl: bad })).status, 422, bad);
    assert.equal((await admin.call("PUT", "/api/admin/settings", { ...defaultSettings, paymentUrl })).status, 200);
    assert.ok((await page("/pay-online")).includes(`href="${paymentUrl}"`));
    await admin.call("PUT", "/api/admin/settings", defaultSettings);
    assert.ok(!(await page("/pay-online")).includes(paymentUrl));
  });
});

describe("public pages", () => {
  it("have unique metadata, canonical links and valid structured data", async () => {
    const titles = new Set<string>();
    for (const path of ["/", "/about", "/services", "/get-a-quote", "/reviews", "/pay-online", "/contact", "/privacy-policy"]) {
      const response = await fetch(BASE + path);
      const html = await response.text();
      assert.equal(response.status, 200);
      assert.equal(html.match(/<h1/g)?.length, 1, path);
      titles.add(/<title>(.*?)<\/title>/.exec(html)?.[1] ?? "");
      assert.ok(html.includes(`rel="canonical" href="${BASE}${path === "/" ? "" : path}`), path);
      assert.ok(html.includes('property="og:image"'));
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
      assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    }
    assert.equal(titles.size, 8);
  });
  it("keeps admin out of search engines and lists every page in the sitemap", async () => {
    assert.match(await page("/robots.txt"), /Disallow: \/admin/);
    assert.equal((await page("/sitemap.xml")).match(/<loc>/g)?.length, 8);
    assert.match((await fetch(`${BASE}/admin/login`)).headers.get("x-robots-tag") ?? "", /noindex/);
    assert.equal((await fetch(`${BASE}/missing-page`)).status, 404);
  });
});
