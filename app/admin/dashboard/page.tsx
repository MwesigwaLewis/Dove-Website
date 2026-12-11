"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Image as ImageIcon, Loader2, MapPin, PencilLine, Phone, CalendarDays } from "lucide-react";
import { ContentData, ImageMap } from "@/types";
import { DEFAULT_CONTENT } from "@/lib/constants";

export default function DashboardHome() {
  const [content, setContent] = useState<ContentData>(DEFAULT_CONTENT);
  const [images, setImages] = useState<ImageMap>({});
  const [photoCount, setPhotoCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/content").then((r) => r.json()),
      fetch("/api/images").then((r) => r.json()),
      fetch("/api/images/list").then((r) => r.json()),
    ]).then(([c, i, l]) => {
      setContent({ ...DEFAULT_CONTENT, ...c, contact: { ...DEFAULT_CONTENT.contact, ...(c.contact || {}) } });
      setImages(i.images || {});
      setPhotoCount(l.images?.length || 0);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-72 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-dove-green" /></div>;

  const assigned = ["hero", "about", "lawns", "accommodation", "contact"].filter((key) => Boolean(images[key as keyof ImageMap])).length;
  const contact = content.contact || DEFAULT_CONTENT.contact;
  const bookedCount = content.availability?.blockedRanges?.length || 0;

  return <div className="space-y-7">
    <section className="border-b border-[#d8e4de] pb-7"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dove-green/45">Dove Lawns & Accommodation</p><h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-dove-green sm:text-4xl">Website management</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-dove-green/60">Use the regular editors for everyday changes. Site View is optional when you want to edit while looking at the website.</p></div></div></section>

    <section className="grid gap-px overflow-hidden border border-[#d8e4de] bg-[#d8e4de] sm:grid-cols-2 lg:grid-cols-4">
      <Stat icon={PencilLine} label="Editable content" value="11" detail="Text and list sections" />
      <Stat icon={ImageIcon} label="Photos" value={String(photoCount)} detail={`${assigned} site areas assigned`} />
      <Stat icon={CalendarDays} label="Availability" value={content.showAvailabilityCalendar ? "On" : "Off"} detail={`${bookedCount} booked period${bookedCount === 1 ? "" : "s"}`} />
      <Stat icon={Phone} label="Contact" value={contact.warden || "—"} detail="Phone, email and location" />
    </section>

    <section className="grid gap-7 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="border border-[#d8e4de] bg-white">
        <div className="border-b border-[#e3ebe7] px-5 py-4"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-dove-green/45">Manage the website</p><h2 className="mt-1 font-display text-xl font-bold text-dove-green">Choose the editor that suits the job.</h2></div>
        <div className="grid md:grid-cols-2 xl:grid-cols-4">
          <Action href="/admin/dashboard/content" number="01" title="Edit content" text="Update headlines, descriptions, event types, facilities and accommodation wording directly in forms." />
          <Action href="/admin/dashboard/images" number="02" title="Manage photos" text="Upload property photos, assign them to site areas and organise the gallery." />
          <Action href="/admin/dashboard/availability" number="03" title="Availability" text="Turn the public calendar on or off and mark booked dates." />
          <Action href="/admin/dashboard/contact" number="04" title="Update contact" text="Keep the phone, email, location, map address and map setting accurate." />
        </div>
      </div>

      <div className="bg-dove-green p-6 text-white"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">Optional editing mode</p><h2 className="mt-2 font-display text-2xl font-bold">Site View</h2><p className="mt-3 text-sm leading-6 text-white/65">Open Site View from the button in the top-right whenever you want to edit directly against the page layout. It starts as a clean preview, so it never gets in the way of normal administration.</p><div className="mt-6 border-t border-white/10 pt-5 text-xs leading-6 text-white/65"><p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dove-cyan" />{contact.location}</p><p className="mt-2">Saved changes refresh the public site&apos;s cached content automatically.</p></div></div>
    </section>
  </div>;
}

function Stat({ icon: Icon, label, value, detail }: { icon: React.ElementType; label: string; value: string; detail: string }) { return <div className="bg-white p-5"><Icon className="h-5 w-5 text-dove-green/55" /><p className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-dove-green/45">{label}</p><p className="mt-1 truncate font-display text-xl font-bold text-dove-green">{value}</p><p className="mt-1 text-xs text-dove-green/50">{detail}</p></div>; }
function Action({ href, number, title, text }: { href: string; number: string; title: string; text: string }) { return <Link href={href} className="group border-b border-[#e3ebe7] p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"><span className="text-[10px] font-bold tracking-[0.16em] text-dove-green/35">{number}</span><h3 className="mt-5 flex items-center justify-between font-bold text-dove-green">{title}<ArrowRight className="h-4 w-4 text-dove-green/35 transition-transform group-hover:translate-x-1" /></h3><p className="mt-2 text-xs leading-5 text-dove-green/55">{text}</p></Link>; }
