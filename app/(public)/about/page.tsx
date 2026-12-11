import Link from "next/link";
import { BadgeCheck, Heart, TreePine, UsersRound } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { DEFAULT_CONTENT, LANDMARK, LOCATION, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ImageFrame from "@/components/ImageFrame";

export default async function AboutPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const values = content.coreValues?.length ? content.coreValues : [];
  const valueCards = [
    {
      title: "Hospitality First",
      description: "Every guest is family. We treat every visitor with warmth, respect, and genuine care.",
      icon: Heart,
    },
    {
      title: "Nature-Centered",
      description: "Our venue celebrates the natural beauty of Uganda. We preserve and enhance our surroundings.",
      icon: TreePine,
    },
    {
      title: "Community Focused",
      description: "We serve our local community in Gayaza and Wakiso, supporting churches, families, and events.",
      icon: UsersRound,
    },
    {
      title: "Quality & Value",
      description: "Premium experience at affordable prices. We believe everyone deserves a beautiful venue.",
      icon: BadgeCheck,
    },
  ];
  const legacyAboutText =
    "We host celebrations and overnight stays in Gayaza–Bulamu, Wakiso. The setup is practical: green space for your event, clean rooms with private bathrooms, and rates you can ask about without pressure.";
  const aboutCopy =
    content.aboutText === legacyAboutText ? DEFAULT_CONTENT.aboutText : content.aboutText;
  const aboutParagraphs = String(aboutCopy || "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const rawAbout = images.about || PLACEHOLDER_IMAGES.about;
  const aboutImage = rawAbout.includes("/pictures/about.jpg")
    ? images.lawns || PLACEHOLDER_IMAGES.lawns
    : rawAbout;

  return (
    <div>
      <PageHeader
        eyebrow="About"
        title="A place for gatherings in Gayaza–Bulamu."
        subtitle="Dove Lawns & Accommodation brings event space and overnight stays together near St Luke Bulamu Church of Uganda."
        image={aboutImage}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <ImageFrame src={aboutImage} alt="Dove Lawns and Accommodation" className="h-[420px] sm:h-[480px]" />
          <div>
            <p className="eyebrow">Who we are</p>
            <h2 className="section-title">Hospitality kept simple.</h2>
            <div className="mt-6 space-y-5 text-lg leading-8 text-dove-muted">
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="mt-8 border-l-2 border-dove-cyan pl-5 text-sm leading-7 text-dove-green">
              <span className="font-semibold">{LOCATION}</span>
              <br />
              {LANDMARK}
            </p>
          </div>
        </div>
      </section>

      {values.length ? (
        <section className="border-y border-dove-green/10 bg-dove-surface py-20 sm:py-24">
          <div className="site-container">
            <p className="eyebrow">What we aim for</p>
            <h2 className="section-title">How we look after a visit.</h2>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {valueCards.map(({ title, description, icon: Icon }) => (
                <li key={title} className="rounded-sm border border-dove-green/10 bg-white px-7 py-10 text-center shadow-[0_8px_30px_rgba(8,31,24,0.06)]">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-dove-cyan-soft text-dove-green">
                    <Icon className="h-8 w-8" strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-7 font-display text-[1.45rem] leading-tight text-dove-green">{title}</h3>
                  <p className="mt-4 text-base leading-7 text-dove-muted">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="py-20 sm:py-24">
        <div className="site-container max-w-3xl text-center">
          <h2 className="section-title">Come for the occasion. Stay if you need to.</h2>
          <p className="section-copy mx-auto">
            Whether you are hosting or staying overnight, we want the first enquiry to feel easy.
          </p>
          <Link href="/contact" className="btn-primary mt-8">
            Get in touch
          </Link>
        </div>
      </section>
    </div>
  );
}
