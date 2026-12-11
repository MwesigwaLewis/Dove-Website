import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { formatReceptionCopy, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";

export default async function LawnsPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const uses = content.lawnUses?.length ? content.lawnUses : [];
  const amenities = content.lawnAmenities?.length ? content.lawnAmenities : [];
  const lawnImage = images.lawns || PLACEHOLDER_IMAGES.lawns;
  const gallery = images.gallery?.length ? images.gallery : [];
  const setupLayouts = [
    { title: "Wedding Layout", image: gallery.find((item) => /wedding/i.test(item.caption))?.src || lawnImage },
    { title: "Church Gathering", image: gallery.find((item) => /meeting|event|church/i.test(item.caption))?.src || lawnImage },
    { title: "Party Layout", image: gallery.find((item) => /party|birthday|celebration/i.test(item.caption))?.src || lawnImage },
    { title: "Corporate Event", image: gallery.find((item) => /meeting|corporate/i.test(item.caption))?.src || lawnImage },
  ];
  const setupOptions = [
    "Custom seating arrangements",
    "Stage and podium setup",
    "Tent and canopy options",
    "Decorative lighting support",
    "Sound system accommodation",
    "Catering setup areas",
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Lawns & events"
        title="An outdoor setting you can shape around the day."
        subtitle="Wedding receptions, introductions, birthdays, meetings, and family celebrations — with space to breathe."
        image={lawnImage}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
          <div>
            <p className="eyebrow">What people host here</p>
            <h2 className="section-title">From wedding receptions to quieter gatherings.</h2>
            <p className="section-copy">{formatReceptionCopy(content.lawnsIntro)}</p>
            <ul className="divider-list mt-10">
              {uses.map((use) => (
                <li key={use} className="py-4 font-display text-xl text-dove-green sm:text-2xl">
                  {formatReceptionCopy(use)}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative h-[420px] sm:h-[520px] lg:sticky lg:top-28">
            <Image src={lawnImage} alt="Outdoor lawn event space" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="border-t border-dove-green/10 py-20 sm:py-28">
        <div className="site-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Customizable space</p>
            <h2 className="section-title">Flexible event setup.</h2>
            <p className="section-copy">
              Our lawn is a blank canvas that adapts to your event&apos;s unique needs. Whether you need theater-style seating for a church service, round tables for a wedding reception, or open space for a dance floor, we can help shape the layout around your vision.
            </p>
            <ul className="mt-8 space-y-4">
              {setupOptions.map((option) => (
                <li key={option} className="flex items-center gap-3 text-base text-dove-muted">
                  <Check className="h-5 w-5 shrink-0 text-dove-cyan" strokeWidth={2.5} />
                  {option}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {setupLayouts.map((layout, index) => (
              <div
                key={layout.title}
                className={`relative min-h-[220px] overflow-hidden rounded-sm border-2 border-dashed border-dove-cyan/55 bg-dove-surface sm:min-h-[260px] ${index % 2 ? "mt-10" : ""}`}
              >
                <Image
                  src={layout.image}
                  alt={layout.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dove-green/80 via-dove-green/10 to-transparent" />
                <p className="absolute bottom-5 left-5 right-5 text-sm font-semibold text-white sm:text-base">
                  {layout.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dove-green py-20 text-white sm:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-dove-cyan">Facilities</p>
            <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">Practical things that make the day easier.</h2>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {amenities.map((item) => (
              <li key={item} className="border-t border-white/15 py-4 text-sm font-medium text-white/85">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="site-container flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Ready when you are</p>
            <h2 className="section-title">Tell us about your gathering.</h2>
            <p className="section-copy">We&apos;ll help with availability, arrangements, and current rates.</p>
          </div>
          <Link href="/contact" className="btn-primary self-start sm:self-auto">
            Make an enquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
