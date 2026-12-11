import { Home } from "lucide-react";

export const SITE_NAME = "Dove Lawns & Accommodation Ltd.";
export const SITE_SHORT_NAME = "Dove Lawns";
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  "http://localhost:3000";
export const SITE_URL = configuredSiteUrl.replace(/\/+$/, "");
export const WHATSAPP_NUMBER = "256761299733";
export const PHONE_DISPLAY = "0761 299 733";
export const EMAIL = "mwesigwalewis15@gmail.com";
export const LOCATION = "Gayaza–Bulamu, Wakiso, Uganda";
export const LANDMARK = "Near St Luke Bulamu Church of Uganda";

export function formatReceptionCopy(copy: string | undefined): string {
  if (!copy) return "";
  return copy
    .replace(/\bweddings\s*&\s*wedding receptions?\b/gi, (match) =>
      /^[A-Z]/.test(match) ? "Wedding receptions" : "wedding receptions",
    )
    .replace(/\bweddings\b/gi, (match) =>
      /^[A-Z]/.test(match) ? "Wedding receptions" : "wedding receptions",
    )
    .replace(/\bwedding\b(?!\s+receptions?\b)/gi, (match) =>
      /^[A-Z]/.test(match) ? "Wedding reception" : "wedding reception",
    );
}

export const PLACEHOLDER_IMAGES = {
  hero: "/images/Compound 1.png",
  about: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1400&q=85",
  lawns: "/images/Compound 1.png",
  accommodation: "/images/Compound 2.png",
  contact: "https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=1400&q=85",
  eventWedding: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=900&q=85",
  eventBirthday: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900&q=85",
  eventMeeting: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=85",
  eventIntroduction: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=900&q=85",
};

export function isPlaceholderImage(src: string | undefined | null): boolean {
  if (!src) return false;
  return (Object.values(PLACEHOLDER_IMAGES) as string[]).includes(src);
}

export { Home as SiteLogoIcon };
export const SITE_LOGO_ICON_NAME = "Home";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/lawns", label: "Lawns & Events" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function getNavLinks() {
  return NAV_LINKS;
}

export const DEFAULT_IMAGES = {
  hero: PLACEHOLDER_IMAGES.hero,
  about: PLACEHOLDER_IMAGES.about,
  lawns: PLACEHOLDER_IMAGES.lawns,
  accommodation: PLACEHOLDER_IMAGES.accommodation,
  contact: PLACEHOLDER_IMAGES.contact,
  gallery: [
    { src: PLACEHOLDER_IMAGES.lawns, caption: "Dove Lawns" },
    { src: PLACEHOLDER_IMAGES.eventWedding, caption: "Wedding reception" },
    { src: PLACEHOLDER_IMAGES.eventBirthday, caption: "Birthdays & Parties" },
    { src: PLACEHOLDER_IMAGES.eventMeeting, caption: "Meetings" },
    { src: PLACEHOLDER_IMAGES.eventIntroduction, caption: "Introductions & Celebrations" },
    { src: PLACEHOLDER_IMAGES.accommodation, caption: "Self-contained accommodation" },
  ],
};

export const DEFAULT_CONTENT = {
  heroTitle: "Celebrate, gather, and stay.",
  heroSubtitle:
    "Event lawns and self-contained rooms in Gayaza–Bulamu, Wakiso — near St Luke Bulamu Church of Uganda.",
  introText:
    "Dove Lawns sits in Gayaza–Bulamu with outdoor space for wedding receptions, introductions, birthdays, meetings and family days, plus rooms for guests who want to stay nearby.",
  aboutText:
    "Dove Lawns and Accommodation Ltd was founded with a simple vision: to create a space where people could escape the noise and stress of everyday life. Located in the peaceful village of Bulamu, Gayaza, in Wakiso District, our venue offers a rare combination of natural beauty, practical amenities, and warm hospitality.\n\nWhat started as a dream to share the tranquility of our land has grown into a beloved venue for weddings, church gatherings, family celebrations, and peaceful getaways. The white dove in our logo symbolizes peace, purity, and the serene experience we strive to provide every guest.\n\nOver the years, we've hosted countless memorable events — from intimate wedding ceremonies to large church crusades, from family reunions to corporate retreats. Each event has taught us something new, and we've continuously improved our facilities and services to better serve our community.",
  lawnsIntro:
    "Use the lawns for the occasion you have in mind — ceremonies, receptions, parties, meetings or photos. We keep the space flexible so your day can take shape.",
  lawnUses: [
    "Wedding receptions",
    "Introduction ceremonies",
    "Birthday parties",
    "Corporate meetings & team gatherings",
    "Family celebrations",
    "Photo sessions & special occasions",
  ],
  lawnAmenities: [
    "Convenient parking",
    "Clean, accessible toilets",
    "Reliable electricity",
    "Outdoor seating areas",
    "Wi-Fi availability",
    "Green, photo-friendly surroundings",
  ],
  accommodationText:
    "Our self-contained rooms are ideal for guests who want a comfortable place to stay before or after an event, or simply somewhere convenient to rest while in the area. Rooms are furnished with a bed, private bathroom, TV, Wi-Fi and wardrobe where available, with one room having a slightly different storage arrangement.",
  accommodationAmenities: [
    "Self-contained private bathroom",
    "Comfortable bed",
    "TV",
    "Wi-Fi",
    "Wardrobe/storage where available",
    "Hot water",
    "Parking",
  ],
  coreValues: [
    "Hospitality First",
    "Nature-Centered",
    "Community Focused",
    "Quality & Value",
  ],
  contact: {
    warden: PHONE_DISPLAY,
    email: EMAIL,
    location: `${LOCATION} — ${LANDMARK}`,
    mapAddress: "St Luke Bulamu Church of Uganda, Gayaza-Bulamu, Wakiso, Uganda",
    showMap: true,
  },
  announcements:
    "Dove Lawns & Accommodation — enquire today for bookings, availability and affordable rates.",
  showNews: false,
  news: [],
  showAvailabilityCalendar: false,
  availability: {
    note: "Green days are open for enquiry. Booked days are already taken — contact us if you need help finding another date.",
    blockedRanges: [],
  },
  // Legacy fields are kept so existing admin/KV data remains compatible.
  accommodation: [],
  meals: [],
  laundry: [],
  studentLife: [],
  recreation: [],
  facilities: [],
  fees: { total: "", includes: [] },
  admissions: [],
};
