import Link from "next/link";
import { getContent, getImages } from "@/lib/contentStore";
import { formatReceptionCopy, LANDMARK, LOCATION, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ImageFrame from "@/components/ImageFrame";

export default async function AboutPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const values = content.coreValues?.length ? content.coreValues : [];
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
            <p className="mt-6 text-lg leading-8 text-dove-muted">{formatReceptionCopy(content.aboutText)}</p>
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
            <ul className="mt-12 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value) => (
                <li key={value} className="border-t border-dove-green/15 py-5 font-display text-2xl text-dove-green">
                  {value}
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
