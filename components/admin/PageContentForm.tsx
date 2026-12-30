"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useAdminForm } from "@/hooks/useAdminForm";
import type { ContentField } from "@/lib/content/definitions";
import { ImageUpload } from "./ImageUpload";
import { Panel } from "./parts";

export function PageContentForm({ pageKey, fields, values }: { pageKey: string; fields: Record<string, ContentField>; values: Record<string, string> }) {
  const { errors, saving, save } = useAdminForm({ url: `/api/admin/pages/${pageKey}`, method: "PUT", success: "Content saved. The website is updated." });
  const [images, setImages] = useState(() => Object.fromEntries(Object.entries(fields).filter(([, field]) => field.type === "image").map(([name]) => [name, values[name]])));
  const sections = [...new Set(Object.values(fields).map((field) => field.section))];

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        void save(event.currentTarget, { ...Object.fromEntries(new FormData(event.currentTarget)), ...images });
      }}
    >
      {sections.map((section) => (
        <Panel key={section} title={section}>
          <div className="grid max-w-4xl gap-5">
            {Object.entries(fields).filter(([, field]) => field.section === section).map(([name, field]) =>
              field.type === "image" ? (
                <ImageUpload
                  key={name}
                  id={name}
                  label={field.label}
                  folder="pages"
                  value={images[name] || field.default}
                  hint={field.help}
                  error={errors[name]}
                  removeLabel={images[name] && images[name] !== field.default ? "Remove and use original" : ""}
                  onChange={(url) => setImages((current) => ({ ...current, [name]: url }))}
                />
              ) : (
                <Field key={name} id={name} label={field.label} required hint={field.help} error={errors[name]}>
                  {(props) => field.type === "text"
                    ? <Input {...props} name={name} defaultValue={values[name]} maxLength={field.max} />
                    : <Textarea {...props} name={name} defaultValue={values[name]} maxLength={field.max} rows={field.type === "list" ? 6 : (field.max ?? 0) > 400 ? 5 : 3} />}
                </Field>
              ),
            )}
          </div>
        </Panel>
      ))}
      <div className="sticky bottom-0 -mx-1 border-t border-line bg-mist px-1 py-4">
        <Button type="submit" size="lg" loading={saving}>Save changes</Button>
      </div>
    </form>
  );
}
