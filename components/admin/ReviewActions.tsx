"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ReviewStatus } from "@/lib/constants";
import { useAdmin } from "./AdminProvider";
import { DeleteButton } from "./DeleteButton";

export function ReviewActions({ id, status, name }: { id: string; status: ReviewStatus; name: string }) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const url = `/api/admin/reviews/${id}`;
  const update = async (next: ReviewStatus, success: string) => {
    setBusy(true);
    const result = await api(url, "PATCH", { status: next });
    setBusy(false);
    notify(result.ok ? "success" : "error", result.ok ? success : result.error);
    if (result.ok) router.refresh();
  };
  return (
    <div role="group" aria-label={`Actions for the review by ${name}`} className="flex flex-wrap gap-3">
      {status !== "published" ? <Button variant="navy" disabled={busy} onClick={() => void update("published", "Review published on the website.")}>Publish</Button> : null}
      {status !== "hidden" ? <Button variant="outline" disabled={busy} onClick={() => void update("hidden", "Review hidden from the website.")}>Hide</Button> : null}
      <DeleteButton url={url} title="Delete this review?" text="It will be permanently deleted. To keep a record, hide it instead." success="Review deleted." redirectTo="/admin/reviews" />
    </div>
  );
}
