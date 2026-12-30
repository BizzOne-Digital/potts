"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import type { FieldErrors } from "@/lib/api/errors";
import type { GalleryView } from "@/types";
import { useAdmin } from "./AdminProvider";
import { ImageUpload } from "./ImageUpload";
import { Badge, EmptyState, Panel } from "./parts";

function GalleryItem({ image, index, count, busy, onMove, onRun }: { image: GalleryView; index: number; count: number; busy: boolean; onMove: (from: number, to: number) => void; onRun: (task: () => Promise<{ ok: boolean; error?: string; fieldErrors?: FieldErrors }>, success: string) => Promise<FieldErrors | null> }) {
  const { api, confirm } = useAdmin();
  const [url, setUrl] = useState(image.url);
  const [errors, setErrors] = useState<FieldErrors>({});
  const endpoint = `/api/admin/gallery/${image.id}`;
  return (
    <li className="rounded-lg border border-line bg-white p-5">
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setErrors((await onRun(() => api(endpoint, "PATCH", { url, alt: data.get("alt"), caption: data.get("caption") }), "Image saved.")) ?? {});
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <Badge tone={image.published ? "green" : "gray"}>{image.published ? "Published" : "Hidden"}</Badge>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label={`Move image ${index + 1} up`} disabled={busy || index === 0} onClick={() => onMove(index, index - 1)}><ArrowUp className="size-4" aria-hidden /></Button>
            <Button variant="outline" size="icon" aria-label={`Move image ${index + 1} down`} disabled={busy || index === count - 1} onClick={() => onMove(index, index + 1)}><ArrowDown className="size-4" aria-hidden /></Button>
          </div>
        </div>
        <ImageUpload id={`gallery-${image.id}`} label={`Image ${index + 1}`} folder="gallery" value={url} onChange={setUrl} removeLabel="" error={errors.url} />
        <Field id={`alt-${image.id}`} label="Image description" required hint="Read aloud to visitors who cannot see the image" error={errors.alt}>{(props) => <Input {...props} name="alt" defaultValue={image.alt} maxLength={200} />}</Field>
        <Field id={`caption-${image.id}`} label="Caption" optional error={errors.caption}>{(props) => <Input {...props} name="caption" defaultValue={image.caption} maxLength={300} />}</Field>
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" size="sm" disabled={busy}>Save</Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void onRun(() => api(endpoint, "PATCH", { published: !image.published }), image.published ? "Image hidden from the website." : "Image published.")}>{image.published ? "Unpublish" : "Publish"}</Button>
          <Button
            variant="danger"
            size="sm"
            disabled={busy}
            onClick={async () => {
              if (await confirm({ title: "Remove this image?", text: "It will be deleted from the gallery and from storage. This cannot be undone.", confirmLabel: "Remove" })) {
                await onRun(() => api(endpoint, "DELETE"), "Image removed.");
              }
            }}
          >
            Remove
          </Button>
        </div>
      </form>
    </li>
  );
}

export function GalleryManager({ images }: { images: GalleryView[] }) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});

  const run = async (task: () => Promise<{ ok: boolean; error?: string; fieldErrors?: FieldErrors }>, success: string) => {
    setBusy(true);
    const result = await task();
    setBusy(false);
    notify(result.ok ? "success" : "error", result.ok ? success : (result.error ?? "Something went wrong."));
    if (result.ok) router.refresh();
    return result.ok ? null : (result.fieldErrors ?? {});
  };
  const move = (from: number, to: number) => {
    const ids = images.map((image) => image.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    void run(() => api("/api/admin/gallery/order", "POST", { ids }), "Order updated.");
  };

  return (
    <div className="space-y-6">
      <Panel title="Add an image">
        <form
          key={formKey}
          noValidate
          className="grid gap-5"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const failed = await run(() => api("/api/admin/gallery", "POST", { url: newUrl, alt: data.get("alt"), caption: data.get("caption") }), "Image added and published.");
            setErrors(failed ?? {});
            if (failed) return;
            setNewUrl("");
            setFormKey((key) => key + 1);
          }}
        >
          <ImageUpload id="gallery-new" label="Image" folder="gallery" value={newUrl} onChange={setNewUrl} error={errors.url} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="alt-new" label="Image description" required error={errors.alt}>{(props) => <Input {...props} name="alt" maxLength={200} />}</Field>
            <Field id="caption-new" label="Caption" optional error={errors.caption}>{(props) => <Input {...props} name="caption" maxLength={300} />}</Field>
          </div>
          <Button type="submit" loading={busy} className="justify-self-start">Add image</Button>
        </form>
      </Panel>
      {images.length ? (
        <ul className="grid gap-5 xl:grid-cols-2">
          {images.map((image, index) => <GalleryItem key={`${image.id}-${image.url}`} image={image} index={index} count={images.length} busy={busy} onMove={move} onRun={run} />)}
        </ul>
      ) : <Panel><EmptyState title="No gallery images yet" text="Add photos of your work. The gallery section on the About page appears once an image is published." /></Panel>}
    </div>
  );
}
