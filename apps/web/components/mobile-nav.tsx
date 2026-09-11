"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Blog" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const toggle = useCallback(() => setOpen((prev) => !prev), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="md:hidden">
      {/* Hamburger button */}
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center justify-center rounded-md p-2 text-papyrus-dim transition-colors hover:text-papyrus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Dropdown panel */}
      <div
        className={cn(
          "absolute inset-x-0 top-full border-b border-papyrus-dim/15 bg-obsidian/95 backdrop-blur transition-all duration-200 ease-in-out md:hidden",
          open
            ? "opacity-100 translate-y-0"
            : "pointer-events-none opacity-0 -translate-y-1",
        )}
        aria-hidden={!open}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex max-w-5xl flex-col gap-1 px-6 py-4"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className={cn(
                "rounded-md px-3 py-2.5 font-mono text-xs uppercase tracking-widest transition-colors",
                pathname === link.href
                  ? "bg-papyrus-dim/10 text-papyrus"
                  : "text-papyrus-dim hover:bg-papyrus-dim/5 hover:text-papyrus",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
