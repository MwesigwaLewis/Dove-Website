import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { DEFAULT_IMAGES, formatReceptionCopy, LANDMARK, PHONE_DISPLAY, PLACEHOLDER_IMAGES } from "@/lib/constants";
import ImageFrame from "@/components/ImageFrame";
import OccasionTicker from "@/components/OccasionTicker";
import ShapeDayDialog from "@/components/ShapeDayDialog";

export default async function HomePage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const lawnUses = content.lawnUses?.length ? content.lawnUses.map(formatReceptionCopy) : [];
  const lawnAmenities = content.lawnAmenities?.length ? content.lawnAmenities : [];
  const accommodationAmenities = content.accommodationAmenities?.length ? content.accommodationAmenities : [];
  const gallery = images.gallery?.length ? images.gallery : DEFAULT_IMAGES.gallery;

  const heroImage = images.hero || PLACEHOLDER_IMAGES.hero;
  const heroMobileImage = images.heroMobile;
  const lawnImage = images.lawns || PLACEHOLDER_IMAGES.lawns;
  const accommodationImage = images.accommodation || PLACEHOLDER_IMAGES.accommodation;

  return (
    <div>
      {/* Hero — full-bleed, brand first */}
      <section className="relative min-h-[680px] overflow-hidden bg-dove-green lg:min-h-[calc(100svh-104px)]">
        <picture className="absolute inset-0">
          {heroMobileImage ? <source media="(max-width: 639px)" srcSet={heroMobileImage} /> : null}
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-ken object-cover object-center sm:object-[58%_center]"
          />
        </picture>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,31,24,0.66)_0%,rgba(8,31,24,0.4)_42%,rgba(8,31,24,0.1)_76%,rgba(8,31,24,0.02)_100%),linear-gradient(0deg,rgba(8,31,24,0.42)_0%,transparent_50%)]" />

        <div className="site-container relative flex min-h-[680px] flex-col justify-end pb-14 pt-16 sm:pb-16 lg:min-h-[calc(100svh-104px)] lg:justify-center lg:pb-0">
          <p className="reveal text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-white/90 sm:text-xs">
            <span className="sm:hidden">Event estate <span className="mx-2 text-dove-cyan">•</span> Gayaza–Bulamu</span>
            <span className="hidden sm:inline">Private estate <span className="mx-2 text-dove-cyan">•</span> Exclusive use <span className="mx-2 text-dove-cyan">•</span> Gayaza–Bulamu</span>
          </p>
          <h1 className="reveal reveal-delay-1 mt-5 max-w-[900px] text-[clamp(2rem,9.5vw,3rem)] leading-[1.03] tracking-[-0.035em] text-white sm:text-[3.75rem] lg:text-[5rem] xl:text-[5.75rem] 2xl:text-[6rem]">
            <span className="block font-display">Gather beautifully.</span>
            <span className="mt-1 block font-display font-normal text-[#ead9bd]">Stay comfortably.</span>
          </h1>
          <p className="reveal reveal-delay-2 mt-6 max-w-xl text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
            {formatReceptionCopy(content.heroSubtitle)}
          </p>
          <div className="reveal reveal-delay-3 mt-7 flex flex-col gap-3 sm:flex-row">
            <ShapeDayDialog
              triggerLabel="Check a date"
              triggerClassName="inline-flex items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-dove-green transition hover:bg-dove-cyan"
            />
            <ShapeDayDialog
              triggerLabel="Book a viewing"
              viewing
              triggerClassName="inline-flex items-center justify-center gap-3 rounded-full border border-white/65 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
            />
          </div>
        </div>
      </section>

      <OccasionTicker />

      {/* Shape the day */}
      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow">Shape the day</p>
            <h2 className="section-title">Tell us the gathering. We&apos;ll make room for it.</h2>
          </div>
          <div>
            <p className="text-lg leading-8 text-dove-muted">{formatReceptionCopy(content.introText)}</p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              <Link href="/lawns" className="text-link">
                Explore the lawns
              </Link>
              <Link href="/accommodation" className="text-link">
                See accommodation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lawns */}
      <section className="bg-dove-green text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[420px] lg:min-h-full">
            <Image src={lawnImage} alt="Dove Lawns event space" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-dove-cyan">Lawns &amp; Events</p>
            <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Room for the occasion you have in mind.
            </h2>
            <p className="mt-5 text-base leading-8 text-white/70 sm:text-lg">{formatReceptionCopy(content.lawnsIntro)}</p>
            <ul className="divider-list mt-8 max-w-md">
              {lawnUses.map((use) => (
                <li key={use} className="py-3 text-sm font-medium text-white/85">
                  {use}
                </li>
              ))}
            </ul>
            <Link href="/lawns" className="btn-cyan mt-9 self-start">
              Discover the lawns <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Amenities — simple list, not icon cards */}
      <section className="border-y border-dove-green/10 bg-dove-surface py-20 sm:py-24">
        <div className="site-container">
          <div className="max-w-2xl">
            <p className="eyebrow">On site</p>
            <h2 className="section-title">What&apos;s already here for your guests.</h2>
          </div>
          <ul className="mt-12 grid gap-x-10 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
            {lawnAmenities.map((item) => (
              <li key={item} className="border-t border-dove-green/15 py-4 text-sm font-medium text-dove-green">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Accommodation */}
      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Accommodation</p>
            <h2 className="section-title">Self-contained rooms, close to the lawns.</h2>
            <p className="section-copy">{formatReceptionCopy(content.accommodationText)}</p>
            <ul className="divider-list mt-8 max-w-md">
              {accommodationAmenities.slice(0, 6).map((item) => (
                <li key={item} className="py-3 text-sm font-medium text-dove-green">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/accommodation" className="btn-primary">
                View accommodation <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline">
                Ask about rates
              </Link>
            </div>
          </div>
          <ImageFrame src={accommodationImage} alt="Self-contained accommodation at Dove Lawns" className="h-[420px] sm:h-[500px]" />
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-dove-green py-20 text-white sm:py-24">
        <div className="site-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-dove-cyan">Gallery</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl">A look around Dove.</h2>
            </div>
            <Link href="/gallery" className="btn-on-dark self-start sm:self-auto">
              Open full gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {gallery.slice(0, 4).map((item, index) => (
              <Link
                href="/gallery"
                key={`${item.src}-${index}`}
                className={`group relative overflow-hidden ${index === 0 ? "col-span-2 row-span-2 min-h-[280px] sm:min-h-[360px]" : "min-h-[140px] sm:min-h-[170px]"}`}
              >
                <Image
                  src={item.src}
                  alt={item.caption ? formatReceptionCopy(item.caption) : "Dove Lawns photo"}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-80" />
                <span className="absolute bottom-3 left-3 text-sm font-medium text-white">{item.caption ? formatReceptionCopy(item.caption) : "Dove Lawns"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 sm:py-28">
        <div className="site-container max-w-3xl text-center">
          <p className="eyebrow justify-center">Get in touch</p>
          <h2 className="section-title">Have a gathering in mind? Send a quick enquiry.</h2>
          <p className="section-copy mx-auto">
            Tell us the date and what you need — lawns, rooms, or both — and we&apos;ll confirm availability and rates.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact" className="btn-primary">
              Contact Dove
            </Link>
            <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`} className="btn-outline">
              <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
            </a>
          </div>
          <p className="mt-6 text-sm text-dove-muted">{LANDMARK}</p>
        </div>
      </section>
    </div>
  );
}
