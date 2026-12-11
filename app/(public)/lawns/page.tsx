import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { formatReceptionCopy, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";

export default async function LawnsPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const uses = content.lawnUses?.length ? content.lawnUses : [];
  const amenities = content.lawnAmenities?.length ? content.lawnAmenities : [];
  const lawnImage = images.lawns || PLACEHOLDER_IMAGES.lawns;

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
