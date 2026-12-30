"use client";

import { ExternalLink, FileText, Images, LayoutDashboard, LogOut, Mail, Menu, Package, PencilLine, Settings, Star, Wrench, X } from "lucide-react";
import Link from "next/link";
import { reloadTo } from "@/lib/auth/navigate";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { useAdmin } from "./AdminProvider";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/quotes", label: "Quotes", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/pages", label: "Pages", icon: PencilLine },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];
const itemClass = "flex min-h-11 w-full items-center gap-3 rounded-md px-3.5 font-medium transition-colors [&_svg]:size-5";

function Links({ email, onNavigate }: { email: string; onNavigate?: () => void }) {
  const pathname = usePathname() ?? "";
  const { api, notify } = useAdmin();
  const [leaving, setLeaving] = useState(false);
  return (
    <div className="flex flex-1 flex-col justify-between gap-8 overflow-y-auto p-4">
      <nav aria-label="Admin">
        <ul className="space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn(itemClass, active ? "bg-fire text-white" : "text-[#d3dfe8] hover:bg-white/10 hover:text-white")}>
                  <Icon aria-hidden />{label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-white/15 pt-4 text-[#d3dfe8]">
        <p className="truncate px-3.5 pb-2 text-sm" title={email}>{email}</p>
        <a href="/" target="_blank" rel="noopener" className={cn(itemClass, "hover:bg-white/10 hover:text-white")}><ExternalLink aria-hidden />View website</a>
        <button
          type="button"
          disabled={leaving}
          className={cn(itemClass, "hover:bg-white/10 hover:text-white")}
          onClick={async () => {
            setLeaving(true);
            const result = await api("/api/admin/auth/logout", "POST");
            if (result.ok) return reloadTo("/admin/login");
            setLeaving(false);
            notify("error", result.error);
          }}
        >
          <LogOut aria-hidden />Sign out
        </button>
      </div>
    </div>
  );
}

const Brand = () => <span className="font-heading text-lg font-extrabold text-white">Potts Admin</span>;

export function Sidebar({ email }: { email: string }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-deep lg:flex">
        <div className="flex h-16 items-center border-b border-white/15 px-7"><Brand /></div>
        <Links email={email} />
      </aside>
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between bg-deep px-5 lg:hidden">
        <Brand />
        <button type="button" aria-label="Open menu" className="grid size-11 place-items-center text-white" onClick={() => drawer.current?.showModal()}><Menu className="size-6" aria-hidden /></button>
      </div>
      <dialog ref={drawer} aria-label="Admin menu" className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-deep open:flex open:flex-col lg:hidden" onClick={(event) => event.target === event.currentTarget && close()}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/15 pr-3 pl-7">
          <Brand />
          <button type="button" aria-label="Close menu" className="grid size-11 place-items-center text-white" onClick={close}><X className="size-6" aria-hidden /></button>
        </div>
        <Links email={email} onNavigate={close} />
      </dialog>
    </>
  );
}
