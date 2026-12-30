"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { toCents, useAdminForm } from "@/hooks/useAdminForm";
import { QUOTE_STATUS_LABELS, QUOTE_STATUSES, type EmailStatus, type QuoteStatus } from "@/lib/constants";
import type { QuoteDetail } from "@/types";
import { useAdmin } from "./AdminProvider";
import { EmailBadge, Panel } from "./parts";

export function QuoteManager({ quote }: { quote: QuoteDetail }) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const url = `/api/admin/quotes/${quote.id}`;
  const { errors, saving, save } = useAdminForm({ url, method: "PATCH", success: "Quote updated." });
  const [status, setStatus] = useState<QuoteStatus>(quote.status);
  const [busy, setBusy] = useState(false);

  const act = async (task: () => ReturnType<typeof api>, success: string) => {
    setBusy(true);
    const result = await task();
    setBusy(false);
    notify(result.ok ? "success" : "error", result.ok ? success : result.error);
    if (result.ok) router.refresh();
    return result.ok;
  };

  return (
    <div className="space-y-6">
      <Panel title="Manage quote">
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void save(event.currentTarget, { status, quotedPriceCents: toCents(data.get("price")), adminNotes: String(data.get("adminNotes") ?? "") });
          }}
        >
          <Field id="status" label="Status" error={errors.status}>
            {(props) => <Select {...props} value={status} onChange={(event) => setStatus(event.target.value as QuoteStatus)}>{QUOTE_STATUSES.map((value) => <option key={value} value={value}>{QUOTE_STATUS_LABELS[value]}</option>)}</Select>}
          </Field>
          <Field id="price" label="Final quoted price (USD)" error={errors.quotedPriceCents}>
            {(props) => <Input {...props} name="price" inputMode="decimal" defaultValue={quote.quotedPriceCents === null ? "" : quote.quotedPriceCents / 100} />}
          </Field>
          <Field id="adminNotes" label="Private notes" hint="Never shown to the customer" error={errors.adminNotes}>
            {(props) => <Textarea {...props} name="adminNotes" rows={5} maxLength={5000} defaultValue={quote.adminNotes} />}
          </Field>
          <Button type="submit" loading={saving} className="w-full">Save changes</Button>
          {quote.status !== "completed" ? (
            <Button variant="outline" className="w-full" disabled={busy || saving} onClick={async () => { if (await act(() => api(url, "PATCH", { status: "completed" }), "Marked as completed.")) setStatus("completed"); }}>Mark completed</Button>
          ) : null}
        </form>
      </Panel>
      <NotificationPanel status={quote.emailStatus} endpoint={`${url}/notify`} />
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => void act(() => api(url, "PATCH", { archived: !quote.archived }), quote.archived ? "Restored to the active list." : "Moved to the archive.")}>{quote.archived ? "Restore from archive" : "Archive request"}</Button>
    </div>
  );
}

export function NotificationPanel({ status, endpoint }: { status: EmailStatus; endpoint: string }) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Panel title="Owner notification" action={<EmailBadge status={status} />}>
      {status === "not_configured" ? <p className="mb-4 text-slate">Email settings are missing on the server, so no notification was sent.</p> : null}
      {status === "failed" ? <p className="mb-4 text-slate">The mail server did not accept the message. The submission itself is saved.</p> : null}
      <Button
        variant="outline"
        size="sm"
        loading={busy}
        onClick={async () => {
          setBusy(true);
          const result = await api<{ emailStatus: EmailStatus }>(endpoint, "POST");
          setBusy(false);
          if (!result.ok) notify("error", result.error);
          else if (result.emailStatus === "sent") notify("success", "Notification sent.");
          else notify("error", result.emailStatus === "failed" ? "The email could not be delivered. Check the SMTP settings." : "Email is not set up on the server yet.");
          router.refresh();
        }}
      >
        {status === "sent" ? "Send again" : "Try sending"}
      </Button>
    </Panel>
  );
}
