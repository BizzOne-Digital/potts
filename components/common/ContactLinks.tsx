import { Mail, MapPin, Phone } from "lucide-react";
import { telHref } from "@/lib/utils/format";
import type { SettingsView } from "@/types";

export function ContactLinks({ settings }: { settings: Pick<SettingsView, "contactEmail" | "phone" | "serviceArea"> }) {
  const rows = [
    { icon: Mail, label: "Email", value: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
    { icon: Phone, label: "Phone", value: settings.phone, href: telHref(settings.phone) },
    { icon: MapPin, label: "Service area", value: settings.serviceArea },
  ];
  return (
    <dl className="space-y-6">
      {rows.map(({ icon: Icon, label, value, href }) => (
        <div key={label} className="grid grid-cols-[3rem_1fr] items-center gap-x-4">
          <span className="row-span-2 grid size-12 place-items-center rounded-full bg-[#e6eef5] text-fire"><Icon className="size-5.5" strokeWidth={1.8} aria-hidden /></span>
          <dt className="text-sm text-slate">{label}</dt>
          <dd className="font-semibold break-words text-deep [overflow-wrap:anywhere]">
            {href ? <a href={href} className="underline-offset-4 hover:text-fire hover:underline">{value}</a> : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
