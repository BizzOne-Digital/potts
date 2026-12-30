"use client";

import { reloadTo } from "@/lib/auth/navigate";
import { useState } from "react";
import { FormError } from "@/components/common/FormParts";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function LoginForm({ notice }: { notice: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      method="post"
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        try {
          const response = await fetch("/api/admin/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
          });
          if (response.ok) return reloadTo("/admin/dashboard");
          const data = await response.json().catch(() => null);
          setError((data?.fieldErrors && Object.values<string>(data.fieldErrors)[0]) || data?.error || "Could not sign in. Please try again.");
        } catch {
          setError("Could not reach the server. Check your connection and try again.");
        }
        setPending(false);
      }}
    >
      {notice ? <p className="rounded-md bg-mist p-3.5">{notice}</p> : null}
      <Field id="email" label="Email address">{(props) => <Input {...props} name="email" type="email" autoComplete="username" required />}</Field>
      <Field id="password" label="Password">{(props) => <Input {...props} name="password" type="password" autoComplete="current-password" required />}</Field>
      <FormError message={error} />
      <Button type="submit" size="lg" loading={pending} className="w-full">Sign in</Button>
    </form>
  );
}
