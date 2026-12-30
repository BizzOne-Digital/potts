"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { toCents, useAdminForm } from "@/hooks/useAdminForm";
import { PRICING_TYPE_LABELS, PRICING_TYPES, type PricingType } from "@/lib/constants";
import { lines, slugify } from "@/lib/utils/format";
import type { ServiceView, WithId } from "@/types";
import { ImageUpload } from "./ImageUpload";
import { Panel } from "./parts";
import { Toggle } from "./Toggle";

export function ServiceForm({ service, linkedProduct, nextOrder = 1 }: { service?: WithId<ServiceView>; linkedProduct?: { id: string; title: string } | null; nextOrder?: number }) {
  const { errors, saving, save } = useAdminForm({
    url: service ? `/api/admin/services/${service.id}` : "/api/admin/services",
    method: service ? "PATCH" : "POST",
    success: service ? "Service saved. The website is updated." : "Service created.",
    redirectTo: service ? undefined : "/admin/services",
  });
  const [image, setImage] = useState(service?.image ?? "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(service));
  const [pricingType, setPricingType] = useState<PricingType>(service?.pricingType ?? "starting_from");

  return (
    <form
      noValidate
      className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const text = (name: string) => String(data.get(name) ?? "");
        void save(form, {
          name: text("name"), slug, shortDescription: text("shortDescription"), description: text("description"), pricingType,
          priceCents: pricingType === "quote" ? null : toCents(data.get("price")),
          image, features: lines(text("features")), compatibility: lines(text("compatibility")), includedItems: lines(text("includedItems")),
          notice: text("notice"), requestType: text("requestType"), order: Number(text("order") || 0),
          active: data.has("active"), featured: data.has("featured"),
        });
      }}
    >
      <div className="space-y-6">
        <Panel title="Details" >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Service name" required error={errors.name}>
              {(props) => <Input {...props} name="name" defaultValue={service?.name} maxLength={120} onChange={(event) => !slugEdited && setSlug(slugify(event.target.value))} />}
            </Field>
            <Field id="slug" label="URL slug" required hint="Used in links to this service" error={errors.slug}>
              {(props) => <Input {...props} value={slug} maxLength={80} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} />}
            </Field>
            <Field id="shortDescription" label="Short description" required hint="Shown on the homepage card" error={errors.shortDescription} className="sm:col-span-2">
              {(props) => <Textarea {...props} name="shortDescription" rows={2} maxLength={240} defaultValue={service?.shortDescription} className="min-h-20" />}
            </Field>
            <Field id="description" label="Full description" required error={errors.description} className="sm:col-span-2">
              {(props) => <Textarea {...props} name="description" rows={5} maxLength={3000} defaultValue={service?.description} />}
            </Field>
          </div>
        </Panel>
        <Panel title="Lists">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="features" label="Features" hint="One per line" error={errors.features}>
              {(props) => <Textarea {...props} name="features" rows={5} defaultValue={service?.features.join("\n")} />}
            </Field>
            <Field id="includedItems" label="What's included" hint="One per line" error={errors.includedItems}>
              {(props) => <Textarea {...props} name="includedItems" rows={5} defaultValue={service?.includedItems.join("\n")} />}
            </Field>
            <Field id="compatibility" label="Compatible models" hint="One per line. SD card requests can only choose from this list." error={errors.compatibility}>
              {(props) => <Textarea {...props} name="compatibility" rows={5} defaultValue={service?.compatibility.join("\n")} />}
            </Field>
            <Field id="notice" label="Important notice" error={errors.notice}>
              {(props) => <Textarea {...props} name="notice" rows={5} maxLength={1000} defaultValue={service?.notice} />}
            </Field>
          </div>
        </Panel>
      </div>
      <div className="space-y-6">
        <Panel title="Pricing">
          <div className="space-y-5">
            <Field id="pricingType" label="Pricing display" error={errors.pricingType}>
              {(props) => (
                <Select {...props} value={pricingType} onChange={(event) => setPricingType(event.target.value as PricingType)}>
                  {PRICING_TYPES.map((type) => <option key={type} value={type}>{PRICING_TYPE_LABELS[type]}</option>)}
                </Select>
              )}
            </Field>
            {pricingType !== "quote" ? (
              <Field id="price" label="Price (USD)" required error={errors.priceCents}>
                {(props) => <Input {...props} name="price" inputMode="decimal" defaultValue={typeof service?.priceCents === "number" ? service.priceCents / 100 : ""} />}
              </Field>
            ) : null}
            {linkedProduct && pricingType !== "quote" ? (
              <p className="rounded-md bg-mist p-3.5 text-sm leading-relaxed">The website shows the price of the linked product, <Link href={`/admin/products/${linkedProduct.id}`} className="font-semibold text-fire-dark underline underline-offset-2">{linkedProduct.title}</Link>. Change it there.</p>
            ) : null}
          </div>
        </Panel>
        <Panel title="Display">
          <div className="space-y-5">
            <Toggle name="active" label="Active" hint="Visible on the website and in the quote form" defaultChecked={service?.active ?? true} />
            <Toggle name="featured" label="Featured" hint="Shown on the homepage" defaultChecked={service?.featured ?? true} />
            <Field id="order" label="Display order" hint="Lower numbers appear first" error={errors.order}>
              {(props) => <Input {...props} name="order" type="number" min={0} max={999} defaultValue={service?.order ?? nextOrder} />}
            </Field>
            <Field id="requestType" label="Quote form fields" error={errors.requestType}>
              {(props) => (
                <Select {...props} name="requestType" defaultValue={service?.requestType ?? "programming"}>
                  <option value="programming">Device programming</option>
                  <option value="sd-card">SD card with shipping</option>
                  <option value="other">General request</option>
                </Select>
              )}
            </Field>
          </div>
        </Panel>
        <Panel><ImageUpload id="image" label="Service image" folder="products" value={image} onChange={setImage} error={errors.image} /></Panel>
        <Button type="submit" size="lg" loading={saving} className="w-full">{service ? "Save changes" : "Create service"}</Button>
      </div>
    </form>
  );
}
