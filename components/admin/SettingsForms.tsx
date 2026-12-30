"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useAdminForm } from "@/hooks/useAdminForm";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/constants";
import type { SettingsView } from "@/types";
import { ImageUpload } from "./ImageUpload";
import { Panel } from "./parts";

export function SettingsForm({ settings }: { settings: SettingsView }) {
  const { errors, saving, save } = useAdminForm({ url: "/api/admin/settings", method: "PUT", success: "Settings saved. The website is updated." });
  const [logo, setLogo] = useState(settings.logo);
  const [socialImage, setSocialImage] = useState(settings.socialImage);
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        void save(event.currentTarget, { ...Object.fromEntries(new FormData(event.currentTarget)), logo, socialImage });
      }}
    >
      <Panel title="Business details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="businessName" label="Business name" required error={errors.businessName}>{(props) => <Input {...props} name="businessName" defaultValue={settings.businessName} maxLength={120} />}</Field>
          <Field id="serviceArea" label="Service area" required error={errors.serviceArea}>{(props) => <Input {...props} name="serviceArea" defaultValue={settings.serviceArea} maxLength={120} />}</Field>
          <Field id="contactEmail" label="Public email" required error={errors.contactEmail}>{(props) => <Input {...props} name="contactEmail" type="email" defaultValue={settings.contactEmail} />}</Field>
          <Field id="phone" label="Public phone" required error={errors.phone}>{(props) => <Input {...props} name="phone" type="tel" defaultValue={settings.phone} />}</Field>
          <div className="sm:col-span-2"><ImageUpload id="logo" label="Logo" folder="misc" value={logo || "/brand/logo.svg"} hint="A wide PNG or WebP with a transparent background works best." error={errors.logo} removeLabel={logo && logo !== "/brand/logo.svg" ? "Remove and use original" : ""} onChange={setLogo} /></div>
        </div>
      </Panel>
      <Panel title="Search and sharing">
        <div className="grid gap-5">
          <Field id="seoDescription" label="Business description" required hint="Used in structured data for search engines. Page titles and descriptions are edited under Pages." error={errors.seoDescription}>{(props) => <Textarea {...props} name="seoDescription" rows={3} maxLength={300} defaultValue={settings.seoDescription} />}</Field>
          <ImageUpload id="socialImage" label="Social sharing image" folder="misc" value={socialImage || "/images/og.jpg"} hint="1200 x 630." error={errors.socialImage} removeLabel={socialImage && socialImage !== "/images/og.jpg" ? "Remove and use original" : ""} onChange={setSocialImage} />
        </div>
      </Panel>
      <Panel title="Online payments">
        <Field id="paymentUrl" label="Payment link" optional hint="Paste a payment link from Stripe, PayPal, or Square that lets the customer enter the amount. Until one is added, the Pay Online page asks customers to contact you." error={errors.paymentUrl}>{(props) => <Input {...props} name="paymentUrl" type="url" placeholder="https://" maxLength={500} defaultValue={settings.paymentUrl} />}</Field>
      </Panel>
      <Panel title="Social links">
        <p className="-mt-3 mb-5 text-slate">Only links you add here appear on the website.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="facebookUrl" label="Facebook" optional error={errors.facebookUrl}>{(props) => <Input {...props} name="facebookUrl" type="url" placeholder="https://" defaultValue={settings.facebookUrl} />}</Field>
          <Field id="instagramUrl" label="Instagram" optional error={errors.instagramUrl}>{(props) => <Input {...props} name="instagramUrl" type="url" placeholder="https://" defaultValue={settings.instagramUrl} />}</Field>
          <Field id="youtubeUrl" label="YouTube" optional error={errors.youtubeUrl}>{(props) => <Input {...props} name="youtubeUrl" type="url" placeholder="https://" defaultValue={settings.youtubeUrl} />}</Field>
        </div>
      </Panel>
      <Button type="submit" size="lg" loading={saving}>Save settings</Button>
    </form>
  );
}

export function PasswordForm() {
  const { errors, saving, save } = useAdminForm({ url: "/api/admin/auth/password", method: "POST", success: "Password changed. Other devices were signed out." });
  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (await save(form, Object.fromEntries(new FormData(form)))) form.reset();
      }}
    >
      <Panel title="Change password">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="currentPassword" label="Current password" required error={errors.currentPassword}>{(props) => <Input {...props} name="currentPassword" type="password" autoComplete="current-password" />}</Field>
          <Field id="newPassword" label="New password" required hint={`At least ${MIN_PASSWORD_LENGTH} characters`} error={errors.newPassword}>{(props) => <Input {...props} name="newPassword" type="password" autoComplete="new-password" />}</Field>
          <Field id="confirmPassword" label="Confirm new password" required error={errors.confirmPassword}>{(props) => <Input {...props} name="confirmPassword" type="password" autoComplete="new-password" />}</Field>
        </div>
        <Button type="submit" variant="navy" loading={saving} className="mt-6">Change password</Button>
      </Panel>
    </form>
  );
}
