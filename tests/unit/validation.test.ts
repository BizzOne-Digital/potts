import { describe, expect, it } from "vitest";
import { serviceSchema, settingsSchema } from "@/lib/validation/admin";
import { contactSchema, quoteSchema } from "@/lib/validation/public";
import { defaultServices, defaultSettings } from "@/lib/content/defaults";

const id = "3b241101-e2bb-4255-8caf-4136c566a962";
const quote = {
  submissionId: id, fullName: "Test Person", email: "Test@Example.com", phone: "(443) 555-0142", service: "scanner-programming", requestType: "programming",
  deviceBrand: "Uniden", deviceModel: "SDS100", state: "Maryland", city: "Towson", counties: "Baltimore",
};
const sdCard = { scannerModel: "Uniden SDS100", quantity: "2", addressLine1: "1 Test St", city: "Towson", state: "Maryland", zip: "21204" };
const paths = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) => result.error?.issues.map((issue) => issue.path.join(".")) ?? [];

describe("quoteSchema", () => {
  it("normalizes contact details", () => {
    expect(quoteSchema.parse(quote)).toMatchObject({ email: "test@example.com", phone: "443-555-0142", sdCard: null });
  });
  it("requires device details for programming only", () => {
    const missing = { ...quote, deviceBrand: "", deviceModel: "" };
    expect(paths(quoteSchema.safeParse(missing))).toEqual(["deviceBrand", "deviceModel"]);
    expect(quoteSchema.safeParse({ ...missing, requestType: "other" }).success).toBe(true);
  });
  it("requires shipping details for SD cards", () => {
    expect(quoteSchema.safeParse({ ...quote, requestType: "sd-card" }).success).toBe(false);
    expect(quoteSchema.parse({ ...quote, requestType: "sd-card", sdCard }).sdCard?.quantity).toBe(2);
    expect(paths(quoteSchema.safeParse({ ...quote, requestType: "sd-card", sdCard: { ...sdCard, zip: "12", quantity: "0" } }))).toEqual(["sdCard.quantity", "sdCard.zip"]);
  });
  it.each(["123", "443-555", "+44 20 7946 0958", "abcdefghij"])("rejects phone %s", (phone) => {
    expect(paths(quoteSchema.safeParse({ ...quote, phone }))).toContain("phone");
  });
  it("rejects query objects in place of text", () => {
    expect(quoteSchema.safeParse({ ...quote, email: { $ne: null } }).success).toBe(false);
  });
});

describe("other schemas", () => {
  it("treats the contact phone as optional but validates it when given", () => {
    const message = { submissionId: id, fullName: "A", email: "a@b.co", subject: "Hi", message: "A longer message" };
    expect(contactSchema.parse({ ...message, phone: "" }).phone).toBe("");
    expect(contactSchema.safeParse({ ...message, phone: "12" }).success).toBe(false);
  });
  it("accepts every seeded service and the seeded settings", () => {
    for (const service of defaultServices) expect(serviceSchema.safeParse(service).success).toBe(true);
    expect(settingsSchema.safeParse(defaultSettings).success).toBe(true);
  });
  it("requires a price unless the service is quote only", () => {
    expect(paths(serviceSchema.safeParse({ ...defaultServices[0], priceCents: null }))).toEqual(["priceCents"]);
  });
  it("rejects unsafe social links", () => {
    for (const facebookUrl of ["javascript:alert(1)", "https://facebook.com.evil.test/x", "http://facebook.com/x"]) {
      expect(settingsSchema.safeParse({ ...defaultSettings, facebookUrl }).success).toBe(false);
    }
  });
});
