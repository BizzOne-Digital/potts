"use client";

import { Menu, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/common/ButtonLink";
import { HEADER_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });

export function Header({ logo }: { logo: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  return (
    <header className={cn("sticky top-0 z-50 border-b border-line bg-white transition-shadow duration-300", scrolled && "shadow-[0_6px_24px_-12px_rgb(7_31_53/0.35)]")}>
      <a href="#main" className="absolute left-4 top-3 z-10 -translate-y-24 rounded-md bg-deep px-4 py-3 font-semibold text-white focus:translate-y-0">Skip to main content</a>
      <div className="container-site flex h-[4.75rem] items-center justify-between gap-6 lg:h-[5.5rem]">
        <Link href="/" className="shrink-0" onClick={() => close()}>{logo}</Link>
        <div className="hidden items-center gap-7 lg:flex xl:gap-9">
          <nav aria-label="Main">
            <ul className="flex items-center gap-6 xl:gap-8">
              {HEADER_LINKS.map(({ href, label }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative block py-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-[3px] after:origin-left after:bg-fire after:transition-transform after:duration-300 hover:text-fire",
                        active ? "text-fire after:scale-x-100" : "text-deep after:scale-x-0 hover:after:scale-x-100",
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <span aria-hidden className="h-9 w-px bg-line" />
          <div className="flex gap-3">
            <ButtonLink href="/pay-online" variant="outline" className="whitespace-nowrap">Pay Online</ButtonLink>
            <ButtonLink href="/get-a-quote" className="whitespace-nowrap">Get a Quote</ButtonLink>
          </div>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 grid size-12 place-items-center rounded-md text-deep hover:bg-mist lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onPointerEnter={() => setRequested(true)}
          onClick={() => {
            setRequested(true);
            setOpen((value) => !value);
          }}
        >
          {open ? <X className="size-7" aria-hidden /> : <Menu className="size-7" aria-hidden />}
        </button>
      </div>
      {requested ? <MobileMenu open={open} pathname={pathname} onClose={close} /> : null}
    </header>
  );
}
