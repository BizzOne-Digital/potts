"use client";

import { CircleAlert, CircleCheckBig } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/** Hidden from people and assistive technology. Automated submissions tend to fill it in. */
export function Honeypot() {
  return (
    <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden>
      <label>Leave this empty<input type="text" name="companyWebsite" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <div role="alert">
      {message ? <p className="flex gap-3 rounded-md border border-fire/40 bg-[#fdf3f3] p-4 font-medium text-fire-dark"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />{message}</p> : null}
    </div>
  );
}

export function FormSuccess({ title, text, children, onReset, resetLabel }: { title: string; text: string; children?: React.ReactNode; onReset: () => void; resetLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="enter rounded-xl border border-line bg-white p-7 shadow-card outline-none sm:p-10">
      <CircleCheckBig className="size-12 text-[#1f7a4d]" strokeWidth={1.8} aria-hidden />
      <h2 className="mt-5 text-title">{title}</h2>
      <p className="mt-3 max-w-xl text-lg leading-relaxed">{text}</p>
      {children}
      <Button variant="outline" className="mt-7" onClick={onReset}>{resetLabel}</Button>
    </div>
  );
}
