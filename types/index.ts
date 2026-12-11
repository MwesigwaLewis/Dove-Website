export interface AvailabilityBlock {
  id: string;
  /** Inclusive start date, YYYY-MM-DD */
  start: string;
  /** Inclusive end date, YYYY-MM-DD */
  end: string;
  label?: string;
}

export interface ContentData {
  heroTitle?: string;
  heroSubtitle?: string;
  introText?: string;
  aboutText?: string;
  lawnsIntro?: string;
  lawnUses?: string[];
  lawnAmenities?: string[];
  accommodationText?: string;
  accommodationAmenities?: string[];
  coreValues?: string[];

  // Legacy fields retained for backward compatibility with existing KV data/admin storage.
  accommodation?: string[];
  meals?: string[];
  laundry?: string[];
  studentLife?: string[];
  recreation?: string[];
  facilities?: string[];
  fees?: {
    total: string;
    includes: string[];
  };
  admissions?: string[];

  contact?: {
    warden: string;
    email: string;
    location: string;
    mapAddress?: string;
    showMap?: boolean;
  };
  announcements?: string;
  showNews?: boolean;
  news?: { title: string; date: string; content: string }[];

  /** When true, the public availability calendar is shown (Contact page). */
  showAvailabilityCalendar?: boolean;
  availability?: {
    note?: string;
    blockedRanges?: AvailabilityBlock[];
  };
}

export interface AuditLog {
  id: string;
  adminId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  reason?: string;
  createdAt: string;
}

export interface ImageData {
  hero?: string;
  about?: string;
  lawns?: string;
  accommodation?: string;
  contact?: string;
}

export interface UploadedImage {
  url: string;
  pathname: string;
  label: string;
  section: string;
}

export interface GalleryImage {
  src: string;
  caption: string;
}

export interface ImageMap {
  hero?: string;
  heroMobile?: string;
  about?: string;
  lawns?: string;
  accommodation?: string;
  contact?: string;

  // Legacy assignments retained for existing stored data.
  meals?: string;
  laundry?: string;
  studentLife?: string;
  recreation?: string;
  facilities?: string;
  computerLab?: string;
  study?: string;
  supervisedAccess?: string;
  gallery?: GalleryImage[];
}
