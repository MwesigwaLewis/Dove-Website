import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { EMAIL, LANDMARK, LOCATION, NAV_LINKS, PHONE_DISPLAY, SITE_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="bg-dove-green text-white">
      <div className="site-container py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_0.7fr_1fr]">
          <div>
            <BrandLogo onDark />
            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">
              Event lawns and self-contained rooms in Gayaza–Bulamu, Wakiso — near St Luke Bulamu Church of Uganda.
            </p>
          </div>

          <div>
            <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-dove-cyan">Explore</h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.slice(1).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-dove-cyan">Contact</h3>
            <ul className="mt-5 space-y-4">
              <li className="flex gap-3 text-sm leading-6 text-white/70">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-dove-cyan" />
                <span>
                  {LOCATION}
                  <br />
                  {LANDMARK}
                </span>
              </li>
              <li>
                <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`} className="flex items-center gap-3 text-sm text-white/70 hover:text-white">
                  <Phone className="h-4 w-4 text-dove-cyan" />
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 break-all text-sm text-white/70 hover:text-white">
                  <Mail className="h-4 w-4 shrink-0 text-dove-cyan" />
                  {EMAIL}
                </a>
              </li>
            </ul>
            <Link href="/contact" className="mt-6 inline-block text-sm font-semibold text-dove-cyan hover:underline">
              Make an enquiry
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
          <p className="mt-2 sm:mt-0">Gayaza–Bulamu, Wakiso, Uganda</p>
        </div>
      </div>
    </footer>
  );
}
