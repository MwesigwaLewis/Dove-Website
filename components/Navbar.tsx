"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { getNavLinks, PHONE_DISPLAY } from "@/lib/constants";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const navLinks = getNavLinks();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-dove-green/95 backdrop-blur-md">
      <div className="site-container flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="shrink-0 -ml-2 sm:-ml-4 xl:-ml-6" aria-label="Dove Lawns & Accommodation home">
          <BrandLogo compact onDark />
        </Link>

        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative pb-1 text-sm transition-colors ${
                  active ? "font-semibold text-white" : "text-white/70 hover:text-white"
                }`}
              >
                {link.label}
                {active ? <span className="absolute inset-x-0 -bottom-0.5 h-px bg-dove-cyan" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          <a
            href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
          >
            <Phone className="h-4 w-4" />
            {PHONE_DISPLAY}
          </a>
          <Link href="/contact" className="btn-cyan px-5 py-2.5">
            Enquire
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="p-2.5 text-white hover:bg-white/10 xl:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen ? (
        <div className="border-t border-white/10 bg-dove-green xl:hidden">
          <nav className="site-container flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`px-1 py-3 text-sm font-medium ${
                    active ? "text-dove-cyan" : "text-white/85 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
              className="mt-2 inline-flex items-center gap-2 border-t border-white/10 px-1 py-4 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" />
              Call {PHONE_DISPLAY}
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
