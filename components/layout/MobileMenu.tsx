"use client";

import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";
import { ButtonLink } from "@/components/common/ButtonLink";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

export default function MobileMenu({ open, pathname, onClose }: { open: boolean; pathname: string; onClose: (restoreFocus?: boolean) => void }) {
  useEffect(() => {
    if (!open) return;
    const background = document.querySelectorAll<HTMLElement>("#main, #site-footer");
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose(true);
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => desktop.matches && onClose();
    document.documentElement.style.overflow = "hidden";
    background.forEach((element) => (element.inert = true));
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.documentElement.style.overflow = "";
      background.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open, onClose]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open ? (
            <m.div
              id="mobile-menu"
              className="absolute inset-x-0 top-full h-[calc(100dvh-4.75rem)] overflow-y-auto border-t border-line bg-white lg:hidden"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <nav aria-label="Mobile" className="container-site flex flex-col gap-8 py-6">
                <ul>
                  {NAV_LINKS.map(({ href, label }) => {
                    const active = pathname === href;
                    return (
                      <li key={href} className="border-b border-line">
                        <Link href={href} onClick={() => onClose()} aria-current={active ? "page" : undefined} className={cn("block py-4 font-heading text-xl font-bold", active ? "text-fire" : "text-deep")}>
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <ButtonLink href="/get-a-quote" size="lg" arrow onClick={() => onClose()}>Get a Quote</ButtonLink>
              </nav>
            </m.div>
          ) : null}
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  );
}
