import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { formatReceptionCopy, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ImageFrame from "@/components/ImageFrame";

export default async function AccommodationPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const amenities = content.accommodationAmenities?.length ? content.accommodationAmenities : [];
  const accommodationImage = images.accommodation || PLACEHOLDER_IMAGES.accommodation;

  return (
    <div>
      <PageHeader
        eyebrow="Accommodation"
        title="Self-contained rooms for a restful stay."
        subtitle="Convenient when you have an event at Dove — or when you simply need somewhere comfortable nearby."
        image={accommodationImage}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <ImageFrame src={accommodationImage} alt="Self-contained accommodation" className="h-[420px] sm:h-[520px]" />
          <div>
            <p className="eyebrow">The rooms</p>
            <h2 className="section-title">Private bathrooms. Essentials sorted.</h2>
            <p className="section-copy">{formatReceptionCopy(content.accommodationText)}</p>
            <ul className="divider-list mt-9">
              {amenities.map((item) => (
                <li key={item} className="py-3 text-sm font-medium text-dove-green">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm leading-7 text-dove-muted">
              Rates stay flexible — contact us for current prices and availability.
            </p>
            <Link href="/contact" className="btn-primary mt-7">
              Ask about availability <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
