"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { flushSync } from "react-dom";
import { useAdmin } from "@/components/admin/AdminProvider";
import type { FieldErrors } from "@/lib/api/errors";

interface Options {
  url: string;
  method: "POST" | "PUT" | "PATCH";
  success: string;
  /** Where to go after saving. Stays on the page when omitted. */
  redirectTo?: string;
}

/** Save handling shared by the admin forms. The server is the only validator, so messages stay consistent. */
export function useAdminForm({ url, method, success, redirectTo }: Options) {
  const { api, notify } = useAdmin();
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const save = async (form: HTMLFormElement, body: unknown) => {
    if (saving) return false;
    setSaving(true);
    const result = await api(url, method, body);
    setSaving(false);
    if (!result.ok) {
      // Rendered immediately, so the first invalid field is marked before it is focused.
      flushSync(() => setErrors(result.fieldErrors));
      notify("error", result.error);
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return false;
    }
    setErrors({});
    notify("success", success);
    if (redirectTo) router.push(redirectTo);
    router.refresh();
    return true;
  };
  return { errors, saving, save };
}

/** Dollar text to cents. NaN is sent as null so the server reports a missing price. */
export function toCents(value: FormDataEntryValue | null) {
  const text = String(value ?? "").replace(/[$,\s]/g, "");
  if (!text) return null;
  const amount = Number(text);
  return Number.isFinite(amount) ? Math.round(amount * 100) : -1;
}
