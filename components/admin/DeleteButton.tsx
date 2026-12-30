"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAdmin } from "./AdminProvider";

export function DeleteButton({ url, title, text, success, redirectTo }: { url: string; title: string; text: string; success: string; redirectTo: string }) {
  const { api, confirm, notify } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="danger"
      loading={busy}
      onClick={async () => {
        if (!(await confirm({ title, text, confirmLabel: "Delete" }))) return;
        setBusy(true);
        const result = await api(url, "DELETE");
        setBusy(false);
        if (!result.ok) return notify("error", result.error);
        notify("success", success);
        router.push(redirectTo);
        router.refresh();
      }}
    >
      <Trash2 className="size-4" aria-hidden />Delete
    </Button>
  );
}
