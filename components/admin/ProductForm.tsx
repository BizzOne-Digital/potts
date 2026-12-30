"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { toCents, useAdminForm } from "@/hooks/useAdminForm";
import { AVAILABILITY, AVAILABILITY_LABELS } from "@/lib/constants";
import { lines, slugify } from "@/lib/utils/format";
import type { ProductView, WithId } from "@/types";
import { ImageUpload } from "./ImageUpload";
import { Panel } from "./parts";
import { Toggle } from "./Toggle";

const MAX_IMAGES = 8;
type ImageItem = { key: number; url: string };

export function ProductForm({ product, services }: { product?: WithId<ProductView>; services: { value: string; label: string }[] }) {
  const { errors, saving, save } = useAdminForm({
    url: product ? `/api/admin/products/${product.id}` : "/api/admin/products",
    method: product ? "PATCH" : "POST",
    success: product ? "Product saved. The website is updated." : "Product created.",
    redirectTo: product ? undefined : "/admin/products",
  });
  const [images, setImages] = useState<ImageItem[]>(() => (product?.images ?? []).map((url, key) => ({ key, url })));
  const [nextKey, setNextKey] = useState(product?.images.length ?? 0);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const imageError = Object.entries(errors).find(([key]) => key.startsWith("images"))?.[1];

  return (
    <form
      noValidate
      className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const text = (name: string) => String(data.get(name) ?? "");
        const stock = text("stockQuantity").trim();
        void save(form, {
          title: text("title"), slug, description: text("description"), priceCents: toCents(data.get("price")),
          images: images.map((item) => item.url), compatibility: lines(text("compatibility")), availability: text("availability"),
          stockQuantity: stock === "" ? null : Number(stock), serviceSlug: text("serviceSlug"), published: data.has("published"),
        });
      }}
    >
      <div className="space-y-6">
        <Panel title="Details">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="title" label="Product title" required error={errors.title}>
              {(props) => <Input {...props} name="title" defaultValue={product?.title} maxLength={160} onChange={(event) => !slugEdited && setSlug(slugify(event.target.value))} />}
            </Field>
            <Field id="slug" label="URL slug" required error={errors.slug}>
              {(props) => <Input {...props} value={slug} maxLength={80} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} />}
            </Field>
            <Field id="description" label="Description" required error={errors.description} className="sm:col-span-2">
              {(props) => <Textarea {...props} name="description" rows={5} maxLength={3000} defaultValue={product?.description} />}
            </Field>
            <Field id="compatibility" label="Compatible models" hint="One per line" error={errors.compatibility} className="sm:col-span-2">
              {(props) => <Textarea {...props} name="compatibility" rows={6} defaultValue={product?.compatibility.join("\n")} />}
            </Field>
          </div>
        </Panel>
        <Panel title="Images">
          <div className="space-y-5">
            {images.map((item, index) => (
              <ImageUpload
                key={item.key}
                id={`image-${item.key}`}
                label={index === 0 ? "Main image" : `Image ${index + 1}`}
                folder="products"
                value={item.url}
                onChange={(url) => setImages((list) => (url ? list.map((entry) => (entry.key === item.key ? { ...entry, url } : entry)) : list.filter((entry) => entry.key !== item.key)))}
              />
            ))}
            {images.length < MAX_IMAGES ? (
              <ImageUpload
                key={`new-${nextKey}`}
                id="image-new"
                label={images.length ? "Add another image" : "Main image"}
                folder="products"
                value=""
                error={imageError}
                onChange={(url) => {
                  if (!url) return;
                  setImages((list) => [...list, { key: nextKey, url }]);
                  setNextKey((key) => key + 1);
                }}
              />
            ) : null}
          </div>
        </Panel>
      </div>
      <div className="space-y-6">
        <Panel title="Price and availability">
          <div className="space-y-5">
            <Field id="price" label="Price (USD)" required error={errors.priceCents}>
              {(props) => <Input {...props} name="price" inputMode="decimal" defaultValue={product ? product.priceCents / 100 : ""} />}
            </Field>
            <Field id="availability" label="Availability" error={errors.availability}>
              {(props) => <Select {...props} name="availability" defaultValue={product?.availability ?? "made_to_order"}>{AVAILABILITY.map((value) => <option key={value} value={value}>{AVAILABILITY_LABELS[value]}</option>)}</Select>}
            </Field>
            <Field id="stockQuantity" label="Stock quantity" hint="Leave empty if stock is not tracked. In-stock items show as out of stock at 0." error={errors.stockQuantity}>
              {(props) => <Input {...props} name="stockQuantity" type="number" min={0} defaultValue={product?.stockQuantity ?? ""} />}
            </Field>
          </div>
        </Panel>
        <Panel title="Display">
          <div className="space-y-5">
            <Toggle name="published" label="Published" hint="Visible on the website" defaultChecked={product?.published ?? true} />
            <Field id="serviceSlug" label="Linked service" hint="This product's price, images and availability appear with the service" error={errors.serviceSlug}>
              {(props) => (
                <Select {...props} name="serviceSlug" defaultValue={product?.serviceSlug ?? ""}>
                  <option value="">Not linked</option>
                  {services.map((service) => <option key={service.value} value={service.value}>{service.label}</option>)}
                </Select>
              )}
            </Field>
          </div>
        </Panel>
        <Button type="submit" size="lg" loading={saving} className="w-full">{product ? "Save changes" : "Create product"}</Button>
      </div>
    </form>
  );
}
