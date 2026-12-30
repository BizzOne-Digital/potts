import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { defaultProducts, defaultServices } from "@/lib/content/defaults";
import { mergePageData, PAGE_KEYS } from "@/lib/content/definitions";
import { pageSchema } from "@/lib/content/validate";
import { applyProductPricing, effectiveAvailability } from "@/lib/data/serialize";
import { contactNotification } from "@/lib/email/templates";
import { isAllowedImageUrl, isUploadFilename, parseUploadUrl, PLACEHOLDER_IMAGE, resolveImage } from "@/lib/uploads/shared";
import { detectImage } from "@/lib/uploads/signature";
import { cn } from "@/lib/utils/cn";
import { csvCell } from "@/lib/utils/csv";
import { formatPrice, slugify, telHref } from "@/lib/utils/format";

describe("uploads", () => {
  it("accepts only generated filenames", () => {
    expect(isUploadFilename("radio-0a1b.webp")).toBe(true);
    for (const name of ["../secret.png", "a/b.png", "a.svg", "a.png.exe", "%2e%2e.png", ".png", "a..png", "A.png"]) expect(isUploadFilename(name)).toBe(false);
  });
  it("parses only known folders", () => {
    expect(parseUploadUrl("/api/uploads/gallery/a.png")).toEqual({ folder: "gallery", filename: "a.png" });
    expect(parseUploadUrl("/api/uploads/private/a.png")).toBeNull();
  });
  it("falls back for missing, external and legacy images", () => {
    expect(resolveImage("")).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImage("/uploads/old.jpg")).toBe(PLACEHOLDER_IMAGE);
    expect(isAllowedImageUrl("https://evil.test/a.png")).toBe(false);
  });
  it("detects images by content", () => {
    const pad = (bytes: number[]) => Uint8Array.from([...bytes, ...Array(16).fill(0)]);
    expect(detectImage(pad([0xff, 0xd8, 0xff]))?.extension).toBe("jpg");
    expect(detectImage(pad([0x4d, 0x5a]))).toBeNull();
    expect(detectImage(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'>"))).toBeNull();
  });
});

describe("security helpers", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash).not.toContain("correct");
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
  it("neutralizes spreadsheet formulas", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe("\"'=HYPERLINK(\"\"x\"\")\"");
    expect(csvCell(27)).toBe('"27"');
  });
  it("escapes visitor text in emails", () => {
    const mail = contactNotification({ fullName: "<b>x</b>", email: "a@b.co", phone: "", subject: "s", message: "<script>alert(1)</script>" } as never, "https://example.com");
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;b&gt;x&lt;/b&gt;");
  });
});

describe("content", () => {
  it("has valid defaults for every page", () => {
    for (const key of PAGE_KEYS) expect(pageSchema(key).safeParse(mergePageData(key, null)).success).toBe(true);
  });
  it("uses the linked product price", () => {
    const priced = applyProductPricing(defaultServices, [{ ...defaultProducts[0], priceCents: 3100 }]);
    expect(priced.find((service) => service.slug === "pre-programmed-sd-card")?.priceCents).toBe(3100);
    expect(priced[0].priceCents).toBe(4000);
  });
  it("shows tracked items with no stock as unavailable", () => {
    expect(effectiveAvailability({ availability: "in_stock", stockQuantity: 0 })).toBe("out_of_stock");
    expect(effectiveAvailability({ availability: "made_to_order", stockQuantity: null })).toBe("made_to_order");
  });
  it("formats values", () => {
    expect(formatPrice("starting_from", 4000)).toBe("From $40");
    expect(formatPrice("quote", null)).toBe("Request a Quote");
    expect(slugify("Frequency & Talkgroup Setup")).toBe("frequency-talkgroup-setup");
    expect(telHref("443-993-4141")).toBe("tel:+14439934141");
  });
  it("keeps custom font sizes next to text colors", () => {
    expect(cn("text-title", "text-white")).toBe("text-title text-white");
  });
});
