import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { getPage, getServices, getSettings } from "@/lib/data/public";
import { NAV_LINKS } from "@/lib/site";
import { telHref } from "@/lib/utils/format";
import { Logo } from "./Logo";

const linkClass = "inline-block py-1.5 text-slate underline-offset-4 transition-colors hover:text-fire hover:underline";

export async function Footer() {
  const [settings, services, content] = await Promise.all([getSettings(), getServices(), getPage("shared")]);
  const social = [
    { label: "Facebook", href: settings.facebookUrl },
    { label: "Instagram", href: settings.instagramUrl },
    { label: "YouTube", href: settings.youtubeUrl },
  ].filter((item) => item.href);

  return (
    <footer id="site-footer" className="bg-white">
      <div className="container-site grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.2fr_1.2fr] lg:gap-12">
        <div>
          <Logo src={settings.logo} name={settings.businessName} className="max-h-[4.5rem] max-w-[15.5rem]" />
          <p className="mt-5 max-w-xs leading-relaxed text-slate">{content.footerText}</p>
          {social.length ? (
            <ul className="mt-4 flex gap-5">
              {social.map((item) => (
                <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{item.label}</a></li>
              ))}
            </ul>
          ) : null}
        </div>
        <nav aria-labelledby="footer-links">
          <h2 id="footer-links" className="mb-3 text-base">Quick Links</h2>
          <ul>{NAV_LINKS.map(({ href, label }) => <li key={href}><Link href={href} className={linkClass}>{label}</Link></li>)}</ul>
        </nav>
        <nav aria-labelledby="footer-services">
          <h2 id="footer-services" className="mb-3 text-base">Services</h2>
          <ul>{services.map(({ slug, name }) => <li key={slug}><Link href={`/services#${slug}`} className={linkClass}>{name}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className="mb-3 text-base">Contact</h2>
          <ul className="text-slate [&_svg]:mt-2.5 [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:text-fire">
            <li className="flex gap-3"><Mail aria-hidden /><a href={`mailto:${settings.contactEmail}`} className={`${linkClass} break-all`}>{settings.contactEmail}</a></li>
            <li className="flex gap-3"><Phone aria-hidden /><a href={telHref(settings.phone)} className={linkClass}>{settings.phone}</a></li>
            <li className="flex gap-3"><MapPin aria-hidden /><span className="py-1.5">{settings.serviceArea}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-2 py-5 text-sm text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <Link href="/privacy-policy" className={linkClass}>Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}
