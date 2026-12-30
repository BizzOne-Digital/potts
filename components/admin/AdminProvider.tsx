"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { reloadTo } from "@/lib/auth/navigate";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { FieldErrors } from "@/lib/api/errors";
import { CSRF_HEADER } from "@/lib/auth/constants";

export type ApiResult<T> = ({ ok: true } & T) | { ok: false; error: string; fieldErrors: FieldErrors };
interface ConfirmOptions {
  title: string;
  text: string;
  confirmLabel: string;
}
interface Toast {
  id: number;
  tone: "success" | "error";
  text: string;
}
interface AdminContextValue {
  csrfToken: string;
  /** Calls an admin endpoint with the CSRF token and returns a typed result instead of throwing. */
  api: <T = object>(url: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown) => Promise<ApiResult<T>>;
  notify: (tone: Toast["tone"], text: string) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin must be used inside AdminProvider");
  return value;
}

export function AdminProvider({ csrfToken, children }: { csrfToken: string; children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<ConfirmOptions | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const answer = useRef<((value: boolean) => void) | null>(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);

  const notify = useCallback(
    (tone: Toast["tone"], text: string) => {
      const id = nextId.current++;
      setToasts((items) => [...items.slice(-2), { id, tone, text }]);
      window.setTimeout(() => dismiss(id), tone === "error" ? 8000 : 4000);
    },
    [dismiss],
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    setQuestion(options);
    dialogRef.current?.showModal();
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
    });
  }, []);

  const api = useCallback<AdminContextValue["api"]>(
    async (url, method, body) => {
      try {
        const response = await fetch(url, {
          method,
          headers: { [CSRF_HEADER]: csrfToken, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        if (response.status === 401) {
          reloadTo("/admin/login?expired=1");
          return { ok: false, error: "Your session has expired. Please sign in again.", fieldErrors: {} };
        }
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.success) {
          return { ok: false, error: data?.error ?? "Something went wrong. Please try again.", fieldErrors: data?.fieldErrors ?? {} };
        }
        return { ...data, ok: true };
      } catch {
        return { ok: false, error: "Could not reach the server. Check your connection and try again.", fieldErrors: {} };
      }
    },
    [csrfToken],
  );

  const value = useMemo(() => ({ csrfToken, api, notify, confirm }), [csrfToken, api, notify, confirm]);

  return (
    <AdminContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        className="m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded-xl bg-white p-6 shadow-lift"
        onClose={(event) => {
          answer.current?.(event.currentTarget.returnValue === "confirm");
          answer.current = null;
          event.currentTarget.returnValue = "";
        }}
      >
        <h2 id="confirm-title" className="text-xl">{question?.title}</h2>
        <p id="confirm-text" className="mt-2 leading-relaxed text-slate">{question?.text}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={() => dialogRef.current?.close("cancel")}>Cancel</Button>
          <Button onClick={() => dialogRef.current?.close("confirm")}>{question?.confirmLabel}</Button>
        </div>
      </dialog>
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
        {toasts.map((toast) => (
          <div key={toast.id} role={toast.tone === "error" ? "alert" : undefined} className="enter flex items-start gap-3 rounded-lg bg-deep p-4 text-white shadow-lift">
            {toast.tone === "success" ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-[#7fd6a8]" aria-hidden /> : <CircleAlert className="mt-0.5 size-5 shrink-0 text-[#f5a3a3]" aria-hidden />}
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(toast.id)}><X className="size-5" aria-hidden /></button>
          </div>
        ))}
      </div>
    </AdminContext.Provider>
  );
}
