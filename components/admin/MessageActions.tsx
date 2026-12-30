"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { MessageView } from "@/types";
import { useAdmin } from "./AdminProvider";

export function MessageActions({ message }: { message: Pick<MessageView, "id" | "read" | "archived"> }) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const url = `/api/admin/messages/${message.id}`;
  const opened = useRef(false);

  // Opening an unread message marks it read once. Marking it unread afterwards sticks.
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    if (!message.read) void api(url, "PATCH", { read: true }).then((result) => result.ok && router.refresh());
  }, [api, message.read, router, url]);

  const update = async (body: object, success: string) => {
    setBusy(true);
    const result = await api(url, "PATCH", body);
    setBusy(false);
    notify(result.ok ? "success" : "error", result.ok ? success : result.error);
    if (result.ok) router.refresh();
  };
  return (
    <>
      <Button variant="outline" disabled={busy} onClick={() => void update({ read: !message.read }, message.read ? "Marked as unread." : "Marked as read.")}>{message.read ? "Mark unread" : "Mark read"}</Button>
      <Button variant="outline" disabled={busy} onClick={() => void update({ archived: !message.archived }, message.archived ? "Restored to the inbox." : "Moved to the archive.")}>{message.archived ? "Restore" : "Archive"}</Button>
    </>
  );
}
