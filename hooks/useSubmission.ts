"use client";

import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ZodType } from "zod";
import type { FieldErrors } from "@/lib/api/errors";

interface Options {
  endpoint: string;
  /** Loaded on first submit to keep the validation library out of the initial page load. */
  loadSchema: () => Promise<ZodType>;
}

const OFFLINE_MESSAGE = "We could not reach the server. Check your connection and try again. Your details are still here.";

/** Shared behaviour for the public forms: validate, submit once, and confirm only what the server saved. */
export function useSubmission<Result>({ endpoint, loadSchema }: Options) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const inFlight = useRef(false);
  const submissionId = useRef<string | null>(null);

  const submit = useCallback(
    async (form: HTMLFormElement, payload: Record<string, unknown>) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setPending(true);
      setFormError("");

      const showErrors = (next: FieldErrors) => {
        // Rendered immediately, so the first invalid field is marked before it is focused.
        flushSync(() => setErrors(next));
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      };

      try {
        // The same id is sent on every retry, so a request is never stored twice.
        submissionId.current ??= crypto.randomUUID();
        const body = { ...payload, submissionId: submissionId.current };
        const [schema, { toFieldErrors }] = await Promise.all([loadSchema(), import("@/lib/validation/errors")]);
        const checked = schema.safeParse(body);
        if (!checked.success) {
          showErrors(toFieldErrors(checked.error));
          setFormError("Please check the highlighted fields.");
          return;
        }
        setErrors({});
        const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.success) {
          if (data?.fieldErrors) showErrors(data.fieldErrors);
          setFormError(data?.error ?? "Something went wrong on our side. Please try again.");
          return;
        }
        setResult(data);
      } catch {
        setFormError(OFFLINE_MESSAGE);
      } finally {
        inFlight.current = false;
        setPending(false);
      }
    },
    [endpoint, loadSchema],
  );

  const reset = useCallback(() => {
    submissionId.current = null;
    setErrors({});
    setFormError("");
    setResult(null);
  }, []);

  return { errors, formError, pending, result, submit, reset };
}
