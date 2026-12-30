"use client";

import { ImageUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { SafeImage } from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";
import { checkImageFile, uploadImage } from "@/lib/uploads/client";
import { ACCEPTED_IMAGE_TYPES, resolveImage, type UploadFolder } from "@/lib/uploads/shared";
import { cn } from "@/lib/utils/cn";
import { useAdmin } from "./AdminProvider";

interface Props {
  id: string;
  label: string;
  folder: UploadFolder;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  error?: string;
  /** Label for clearing the image. Omit to hide the button. */
  removeLabel?: string;
}

/** Uploads straight away, but content changes only when the surrounding form is saved. */
export function ImageUpload({ id, label, folder, value, onChange, hint, error, removeLabel = "Remove" }: Props) {
  const { csrfToken, api } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [savedValue] = useState(value);
  const [progress, setProgress] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const message = problem || error;

  /** An unsaved upload that is swapped out again is no longer needed. The server keeps anything in use. */
  const discard = (url: string) => {
    if (url && url !== savedValue && url.startsWith("/api/uploads/")) void api("/api/upload", "DELETE", { url });
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || progress !== null) return;
    const invalid = checkImageFile(file);
    setProblem(invalid ?? "");
    if (invalid) return;
    setProgress(0);
    try {
      const url = await uploadImage(file, folder, csrfToken, setProgress);
      discard(value);
      onChange(url);
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : "The image could not be uploaded.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-[0.9375rem] font-semibold text-deep">{label}</p>
      <div
        className={cn("flex flex-col gap-4 rounded-lg border-2 border-dashed p-4 transition-colors sm:flex-row sm:items-center", dragging ? "border-navy bg-mist" : message ? "border-fire" : "border-[#b6c6d3]")}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFile(event.dataTransfer.files[0]);
        }}
      >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-mist sm:w-44">
          {value ? <SafeImage src={resolveImage(value)} alt={`Current ${label.toLowerCase()}`} fill sizes="180px" unoptimized className="object-contain" /> : <span className="grid h-full place-items-center text-sm text-slate">No image</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" size="sm" loading={progress !== null} aria-describedby={`${id}-label`} onClick={() => input.current?.click()}>
              {progress === null ? <ImageUp className="size-4" aria-hidden /> : null}
              {progress !== null ? `Uploading ${progress}%` : value ? "Replace image" : "Choose image"}
            </Button>
            {value && removeLabel ? (
              <Button variant="danger" size="sm" disabled={progress !== null} onClick={() => { discard(value); onChange(""); }}>
                <Trash2 className="size-4" aria-hidden />{removeLabel}
              </Button>
            ) : null}
          </div>
          <p className="mt-2.5 text-sm text-slate">{hint ? `${hint} ` : ""}Drag an image here or choose a file. JPEG, PNG, WebP or AVIF, up to 8MB.</p>
          {message ? <p role="alert" className="mt-1.5 text-sm font-medium text-fire-dark">{message}</p> : null}
        </div>
        <input ref={input} id={id} type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")} aria-labelledby={`${id}-label`} className="sr-only" tabIndex={-1} onChange={(event) => void handleFile(event.target.files?.[0])} />
      </div>
    </div>
  );
}
