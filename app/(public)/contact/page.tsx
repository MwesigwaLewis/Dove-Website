import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getContent, getImages } from "@/lib/contentStore";
import { EMAIL, PHONE_DISPLAY, PLACEHOLDER_IMAGES, WHATSAPP_NUMBER } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import ImageFrame from "@/components/ImageFrame";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";

export default async function ContactPage() {
  const [content, images] = await Promise.all([getContent(), getImages()]);
  const contact = content.contact || { warden: PHONE_DISPLAY, email: EMAIL, location: "Gayaza–Bulamu, Wakiso, Uganda" };
  const mapQuery = contact.mapAddress || contact.location;
  const contactImage = images.contact || PLACEHOLDER_IMAGES.contact;
  const showCalendar = content.showAvailabilityCalendar === true;

  return (
    <div>
      <PageHeader
        eyebrow="Contact"
        title="Ask about dates, rooms, or both."
        subtitle="Lawns bookings, accommodation, availability, and current rates — send a message and we’ll follow up."
        image={contactImage}
      />

      {showCalendar ? (
        <section className="border-b border-dove-green/10 bg-dove-surface py-16 sm:py-20">
          <div className="site-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
            <div>
              <p className="eyebrow">Availability</p>
              <h2 className="section-title">Check open dates before you enquire.</h2>
              <p className="section-copy">
                Booked days are already taken. Open days are free to enquire about — we’ll confirm when you get in touch.
              </p>
            </div>
            <AvailabilityCalendar
              blockedRanges={content.availability?.blockedRanges}
              note={content.availability?.note}
              enquireHref="#enquiry-form"
            />
          </div>
        </section>
      ) : null}

      <section className="py-20 sm:py-28">
        <div className="site-container grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow">Direct lines</p>
            <h2 className="section-title">Call, WhatsApp, or email.</h2>
            <p className="section-copy">A short note about your date and what you need is enough to get started.</p>

            <ul className="mt-10 space-y-0">
              <li className="border-t border-dove-green/15">
                <a href={`tel:${contact.warden.replace(/\s/g, "")}`} className="flex items-center gap-4 py-5 transition hover:text-dove-green">
                  <Phone className="h-5 w-5 text-dove-green" />
                  <span>
                    <span className="block text-xs uppercase tracking-[0.16em] text-dove-muted">Phone</span>
                    <span className="mt-1 block font-semibold text-dove-green">{contact.warden}</span>
                  </span>
                </a>
              </li>
              <li className="border-t border-dove-green/15">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Dove Lawns & Accommodation, I would like to make an enquiry.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 py-5"
                >
                  <MessageCircle className="h-5 w-5 text-dove-green" />
                  <span>
                    <span className="block text-xs uppercase tracking-[0.16em] text-dove-muted">WhatsApp</span>
                    <span className="mt-1 block font-semibold text-dove-green">Chat with us</span>
                  </span>
                </a>
              </li>
              <li className="border-t border-dove-green/15">
                <a href={`mailto:${contact.email}`} className="flex items-center gap-4 py-5">
                  <Mail className="h-5 w-5 shrink-0 text-dove-green" />
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.16em] text-dove-muted">Email</span>
                    <span className="mt-1 block break-all font-semibold text-dove-green">{contact.email}</span>
                  </span>
                </a>
              </li>
              <li className="border-y border-dove-green/15">
                <div className="flex items-start gap-4 py-5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-dove-green" />
                  <span>
                    <span className="block text-xs uppercase tracking-[0.16em] text-dove-muted">Location</span>
                    <span className="mt-1 block font-semibold leading-6 text-dove-green">{contact.location}</span>
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <ContactForm />
        </div>
      </section>

      <section className="border-t border-dove-green/10 bg-dove-surface py-16 sm:py-20">
        <div className="site-container">
          <div className="mb-8">
            <p className="eyebrow">Find us</p>
            <h2 className="section-title text-3xl sm:text-4xl">Near St Luke Bulamu Church of Uganda.</h2>
          </div>
          {contact.showMap !== false ? (
            <div className="overflow-hidden border border-dove-green/10 bg-white">
              <iframe
                title="Dove Lawns location map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                className="h-[360px] w-full border-0 sm:h-[440px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <ImageFrame src={contactImage} alt="Dove Lawns location" className="h-[360px]" />
          )}
          <div className="mt-6 flex flex-col gap-2 text-sm text-dove-muted sm:flex-row sm:items-center sm:justify-between">
            <p>{contact.location}</p>
            <Link href="/lawns" className="text-link">
              View the lawns
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
