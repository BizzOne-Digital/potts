"use client";

import { FormError, FormSuccess, Honeypot } from "@/components/common/FormParts";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useSubmission } from "@/hooks/useSubmission";

const loadSchema = () => import("@/lib/validation/public").then((module) => module.contactSchema);

export function ContactForm({ successText }: { successText: string }) {
  const { errors, formError, pending, result, submit, reset } = useSubmission<{ success: true }>({ endpoint: "/api/contact", loadSchema });

  if (result) return <FormSuccess title="Message sent" text={successText} onReset={reset} resetLabel="Send another message" />;

  return (
    <form
      noValidate
      className="relative grid gap-5 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget, Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Honeypot />
      <p className="text-sm text-slate sm:col-span-2">Fields marked <span className="font-semibold text-fire">*</span> are required.</p>
      <Field id="contact-name" label="Full name" required error={errors.fullName} className="sm:col-span-2">
        {(props) => <Input {...props} name="fullName" autoComplete="name" maxLength={120} />}
      </Field>
      <Field id="contact-email" label="Email address" required error={errors.email}>
        {(props) => <Input {...props} name="email" type="email" autoComplete="email" maxLength={254} />}
      </Field>
      <Field id="contact-phone" label="Phone number" optional error={errors.phone}>
        {(props) => <Input {...props} name="phone" type="tel" autoComplete="tel" maxLength={30} />}
      </Field>
      <Field id="contact-subject" label="Subject" required error={errors.subject} className="sm:col-span-2">
        {(props) => <Input {...props} name="subject" maxLength={160} />}
      </Field>
      <Field id="contact-message" label="Message" required error={errors.message} className="sm:col-span-2">
        {(props) => <Textarea {...props} name="message" rows={6} maxLength={4000} />}
      </Field>
      <div className="space-y-5 sm:col-span-2">
        <FormError message={formError} />
        <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">{pending ? "Sending" : "Send Message"}</Button>
      </div>
    </form>
  );
}
