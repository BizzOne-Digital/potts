import { defaultProducts, defaultServices, defaultSettings } from "@/lib/content/defaults";
import { mergePageData, PAGE_KEYS } from "@/lib/content/definitions";
import * as models from "@/models";
import { run } from "./lib";

const { PageContent, Product, Service, SiteSettings } = models;

/** Safe to rerun: existing records are left alone and deleted records stay deleted. */
void run(async () => {
  for (const model of Object.values(models)) await model.createIndexes();
  console.log("Indexes ready.");

  await SiteSettings.updateOne({ key: "site" }, { $setOnInsert: defaultSettings }, { upsert: true });
  const seeded = new Set((await SiteSettings.findOne({ key: "site" }).lean())?.seededKeys ?? []);

  async function once(key: string, insert: () => Promise<{ upsertedCount: number }>) {
    if (seeded.has(key)) return console.log(`Skipped  ${key} (already seeded)`);
    const { upsertedCount } = await insert();
    await SiteSettings.updateOne({ key: "site" }, { $addToSet: { seededKeys: key } });
    console.log(`${upsertedCount ? "Created" : "Kept   "}  ${key}`);
  }

  for (const { slug, ...service } of defaultServices) {
    await once(`service:${slug}`, () => Service.updateOne({ slug }, { $setOnInsert: service }, { upsert: true }));
  }
  for (const { slug, ...product } of defaultProducts) {
    await once(`product:${slug}`, () => Product.updateOne({ slug }, { $setOnInsert: product }, { upsert: true }));
  }
  for (const key of PAGE_KEYS) {
    await once(`page:${key}`, () => PageContent.updateOne({ key }, { $setOnInsert: { data: mergePageData(key, null) } }, { upsert: true }));
  }
});
