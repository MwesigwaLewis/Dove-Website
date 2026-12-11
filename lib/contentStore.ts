import { Redis } from "@upstash/redis";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { ContentData, ImageMap } from "@/types";
import { DEFAULT_CONTENT, DEFAULT_IMAGES } from "./constants";

const CONTENT_KEY = "hostel:content";
const IMAGES_KEY = "hostel:images";

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

let kv: Redis | null = null;
if (REDIS_URL && REDIS_TOKEN) {
  try {
    kv = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
  } catch (error) {
    console.error("[contentStore] Failed to initialize Redis client:", error);
    kv = null;
  }
} else {
  console.warn("[contentStore] No Redis/KV credentials found. Content and image changes will not persist.");
}

function isLegacyContent(data: ContentData) {
  const title = data.heroTitle?.toLowerCase() || "";
  const email = data.contact?.email?.toLowerCase() || "";
  const location = data.contact?.location?.toLowerCase() || "";
  return title.includes("good turn") || email.includes("centralhub") || location.includes("namirembe hill");
}

async function readContent(): Promise<ContentData> {
  if (!kv) return DEFAULT_CONTENT;
  try {
    const data = await kv.get<ContentData>(CONTENT_KEY);
    if (data) {
      if (isLegacyContent(data)) return DEFAULT_CONTENT;
      return {
        ...DEFAULT_CONTENT,
        ...data,
        contact: { ...DEFAULT_CONTENT.contact, ...data.contact },
        availability: {
          ...DEFAULT_CONTENT.availability,
          ...data.availability,
          blockedRanges: data.availability?.blockedRanges ?? DEFAULT_CONTENT.availability.blockedRanges,
        },
      };
    }
  } catch (error) {
    console.error("[contentStore] Failed to read content:", error);
  }
  return DEFAULT_CONTENT;
}

async function readImages(): Promise<ImageMap> {
  if (!kv) return DEFAULT_IMAGES;
  try {
    const data = await kv.get<ImageMap>(IMAGES_KEY);
    if (data) {
      if (isLegacyImages(data)) return DEFAULT_IMAGES;
      return normalizeImages({ ...DEFAULT_IMAGES, ...data });
    }
  } catch (error) {
    console.error("[contentStore] Failed to read images:", error);
  }
  return DEFAULT_IMAGES;
}

// Public pages read through these cached functions instead of making a Redis
// request on every visitor/page navigation. Updates below invalidate the tags
// and public route cache immediately after a successful save.
const getCachedContent = unstable_cache(readContent, ["dove-content"], {
  revalidate: 300,
  tags: ["dove-content"],
});

const getCachedImages = unstable_cache(readImages, ["dove-images"], {
  revalidate: 300,
  tags: ["dove-images"],
});

export async function getContent(): Promise<ContentData> {
  return getCachedContent();
}

export async function updateContent(newContent: ContentData): Promise<void> {
  if (!kv) throw new Error("Storage is not configured. Set up Redis/KV env vars to save changes.");
  try {
    await kv.set(CONTENT_KEY, newContent);
    revalidateTag("dove-content", { expire: 0 });
    revalidatePath("/", "layout");
  } catch (error) {
    console.error("[contentStore] Failed to update content:", error);
    throw new Error("Failed to update content");
  }
}

function normalizeImages(images: ImageMap): ImageMap {
  if (!images.gallery) return images;
  const rawGallery = images.gallery as unknown as (string | { src: string; caption: string })[];
  const gallery = rawGallery.map((item) => typeof item === "string" ? { src: item, caption: "" } : item);
  return { ...images, gallery };
}

function isLegacyImages(data: ImageMap) {
  return Boolean(data.meals || data.laundry || data.studentLife || data.recreation || data.facilities || data.computerLab || data.study || data.supervisedAccess);
}

export async function getImages(): Promise<ImageMap> {
  return getCachedImages();
}

export async function updateImages(newImages: ImageMap): Promise<void> {
  if (!kv) throw new Error("Storage is not configured. Set up Redis/KV env vars to save changes.");
  try {
    await kv.set(IMAGES_KEY, newImages);
    revalidateTag("dove-images", { expire: 0 });
    revalidatePath("/", "layout");
  } catch (error) {
    console.error("[contentStore] Failed to update images:", error);
    throw new Error("Failed to update images");
  }
}
