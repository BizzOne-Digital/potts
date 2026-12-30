"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { FormError, FormSuccess, Honeypot } from "@/components/common/FormParts";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useSubmission } from "@/hooks/useSubmission";
import { MAX_SD_CARD_QUANTITY, OTHER_SERVICE, US_STATES, type RequestType } from "@/lib/constants";

export interface QuoteServiceOption {
  slug: string;
  name: string;
  requestType: RequestType;
  compatibility: string[];
}

const loadSchema = () => import("@/lib/validation/public").then((module) => module.quoteSchema);

/** Applies ?service=slug when it matches a real option. Isolated so the page itself stays static. */
function ServicePreselect({ slugs, onSelect }: { slugs: string[]; onSelect: (slug: string) => void }) {
  const requested = useSearchParams()?.get("service");
  const valid = requested && slugs.includes(requested) ? requested : null;
  useEffect(() => {
    if (valid) onSelect(valid);
  }, [valid, onSelect]);
  return null;
}

function StateOptions() {
  return (
    <>
      <option value="">Select a state</option>
      {US_STATES.map((state) => <option key={state}>{state}</option>)}
    </>
  );
}

function Group({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-8 first-of-type:border-0 first-of-type:pt-0">
      <legend className="float-left w-full font-heading text-xl font-extrabold text-deep">{title}</legend>
      {text ? <p className="clear-left pt-1.5 text-slate">{text}</p> : null}
      <div className="clear-left grid gap-5 pt-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function QuoteForm({ services, successText }: { services: QuoteServiceOption[]; successText: string }) {
  const { errors, formError, pending, result, submit, reset } = useSubmission<{ reference: string }>({ endpoint: "/api/quotes", loadSchema });
  const [serviceSlug, setServiceSlug] = useState("");
  const service = services.find((item) => item.slug === serviceSlug);
  const requestType: RequestType = service?.requestType ?? "other";
  const isCard = requestType === "sd-card";
  const deviceRequired = requestType === "programming";

  if (result) {
    return (
      <FormSuccess title="Quote request received" text={successText} onReset={reset} resetLabel="Request another quote">
        <p className="mt-5 inline-block rounded-md bg-mist px-4 py-3">Your reference: <strong className="font-heading text-deep">{result.reference}</strong></p>
      </FormSuccess>
    );
  }

  return (
    <form
      noValidate
      className="relative space-y-9"
      onSubmit={(event) => {
        event.preventDefault();
        const { cardModel, cardQuantity, shipLine1, shipLine2, shipCity, shipState, shipZip, ...fields } = Object.fromEntries(new FormData(event.currentTarget));
        const sdCard = isCard
          ? { scannerModel: cardModel, quantity: cardQuantity, addressLine1: shipLine1, addressLine2: shipLine2, city: shipCity, state: shipState, zip: shipZip }
          : null;
        void submit(event.currentTarget, { ...fields, requestType, sdCard });
      }}
    >
      <Suspense><ServicePreselect slugs={[...services.map((item) => item.slug), OTHER_SERVICE.slug]} onSelect={setServiceSlug} /></Suspense>
      <Honeypot />
      <p className="text-sm text-slate">Fields marked <span className="font-semibold text-fire">*</span> are required.</p>

      <Group title="Your contact details">
        <Field id="quote-name" label="Full name" required error={errors.fullName} className="sm:col-span-2">
          {(props) => <Input {...props} name="fullName" autoComplete="name" maxLength={120} />}
        </Field>
        <Field id="quote-email" label="Email address" required error={errors.email}>
          {(props) => <Input {...props} name="email" type="email" autoComplete="email" maxLength={254} />}
        </Field>
        <Field id="quote-phone" label="Phone number" required error={errors.phone}>
          {(props) => <Input {...props} name="phone" type="tel" autoComplete="tel" maxLength={30} />}
        </Field>
      </Group>

      <Group title="Service and device">
        <Field id="quote-service" label="Select service" required error={errors.service} className="sm:col-span-2">
          {(props) => (
            <Select {...props} name="service" value={serviceSlug} onChange={(event) => setServiceSlug(event.target.value)}>
              <option value="">Select a service</option>
              {services.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              <option value={OTHER_SERVICE.slug}>{OTHER_SERVICE.name}</option>
            </Select>
          )}
        </Field>
        {isCard ? (
          <>
            <Field id="quote-card-model" label="Compatible scanner model" required error={errors["sdCard.scannerModel"]}>
              {(props) => service?.compatibility.length ? (
                <Select {...props} name="cardModel" defaultValue="">
                  <option value="">Select your scanner</option>
                  {service.compatibility.map((model) => <option key={model}>{model}</option>)}
                </Select>
              ) : <Input {...props} name="cardModel" maxLength={80} />}
            </Field>
            <Field id="quote-card-quantity" label="Quantity" required error={errors["sdCard.quantity"]}>
              {(props) => <Input {...props} name="cardQuantity" type="number" inputMode="numeric" min={1} max={MAX_SD_CARD_QUANTITY} defaultValue={1} />}
            </Field>
          </>
        ) : (
          <>
            <Field id="quote-brand" label="Device brand" required={deviceRequired} optional={!deviceRequired} hint="For example, Uniden or Unication" error={errors.deviceBrand}>
              {(props) => <Input {...props} name="deviceBrand" maxLength={80} />}
            </Field>
            <Field id="quote-model" label="Device model" required={deviceRequired} optional={!deviceRequired} hint="Usually printed on the front or back label" error={errors.deviceModel}>
              {(props) => <Input {...props} name="deviceModel" maxLength={80} />}
            </Field>
          </>
        )}
      </Group>

      <Group title="Your listening area" text="The location you want your device programmed for.">
        <Field id="quote-state" label="State" required error={errors.state}>
          {(props) => <Select {...props} name="state" defaultValue=""><StateOptions /></Select>}
        </Field>
        <Field id="quote-city" label="City" required error={errors.city}>
          {(props) => <Input {...props} name="city" maxLength={100} />}
        </Field>
        <Field id="quote-counties" label="County or counties" required error={errors.counties} className="sm:col-span-2">
          {(props) => <Input {...props} name="counties" maxLength={300} />}
        </Field>
        <Field id="quote-agencies" label="Agencies of interest" optional hint="Fire, EMS, or other agencies you follow, where legally permitted and supported" error={errors.agencies} className="sm:col-span-2">
          {(props) => <Textarea {...props} name="agencies" rows={3} maxLength={1000} />}
        </Field>
      </Group>

      {isCard ? (
        <Group title="Shipping address" text="Where the prepared SD card should be delivered.">
          <Field id="ship-line1" label="Street address" required error={errors["sdCard.addressLine1"]} className="sm:col-span-2">
            {(props) => <Input {...props} name="shipLine1" autoComplete="shipping address-line1" maxLength={160} />}
          </Field>
          <Field id="ship-line2" label="Apartment, suite, or unit" optional error={errors["sdCard.addressLine2"]} className="sm:col-span-2">
            {(props) => <Input {...props} name="shipLine2" autoComplete="shipping address-line2" maxLength={160} />}
          </Field>
          <Field id="ship-city" label="Shipping city" required error={errors["sdCard.city"]} className="sm:col-span-2">
            {(props) => <Input {...props} name="shipCity" autoComplete="shipping address-level2" maxLength={100} />}
          </Field>
          <Field id="ship-state" label="Shipping state" required error={errors["sdCard.state"]}>
            {(props) => <Select {...props} name="shipState" defaultValue=""><StateOptions /></Select>}
          </Field>
          <Field id="ship-zip" label="ZIP code" required error={errors["sdCard.zip"]}>
            {(props) => <Input {...props} name="shipZip" autoComplete="shipping postal-code" inputMode="numeric" maxLength={10} />}
          </Field>
        </Group>
      ) : null}

      <Group title="Anything else we should know?">
        <Field id="quote-requirements" label="Additional programming requirements" optional error={errors.requirements} className="sm:col-span-2">
          {(props) => <Textarea {...props} name="requirements" rows={4} maxLength={3000} />}
        </Field>
        <Field id="quote-notes" label="Additional notes" optional error={errors.notes} className="sm:col-span-2">
          {(props) => <Textarea {...props} name="notes" rows={3} maxLength={2000} />}
        </Field>
      </Group>

      <div className="space-y-5 border-t border-line pt-8">
        <FormError message={formError} />
        <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">{pending ? "Submitting" : "Submit Quote Request"}</Button>
        <p className="text-sm text-slate">Your details are used only to prepare your quote and respond to your request.</p>
      </div>
    </form>
  );
}
