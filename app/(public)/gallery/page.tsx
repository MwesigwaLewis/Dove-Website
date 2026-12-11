import { getImages } from "@/lib/contentStore";
import { DEFAULT_IMAGES, formatReceptionCopy, isPlaceholderImage, PLACEHOLDER_IMAGES } from "@/lib/constants";
import PageHeader from "@/components/PageHeader";
import ImageFrame from "@/components/ImageFrame";

export default async function GalleryPage() {
  const images = await getImages();
  const gallery = images.gallery?.length ? images.gallery : DEFAULT_IMAGES.gallery;
  const hasRealPhotos = gallery.some((image) => !isPlaceholderImage(image.src));
  const headerImage = images.lawns || gallery[0]?.src || PLACEHOLDER_IMAGES.lawns;

  return (
    <div>
      <PageHeader
        eyebrow="Gallery"
        title="Photos from the grounds and rooms."
        subtitle="Add your own property photos from the admin panel whenever you are ready."
        image={headerImage}
      />

      <section className="py-20 sm:py-28">
        <div className="site-container">
          {!hasRealPhotos ? (
            <p className="mb-10 border-l-2 border-dove-cyan pl-4 text-sm text-dove-muted">
              Sample images are showing for now. Replace them with Dove Lawns photos from the admin dashboard.
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item, index) => (
              <div key={`${item.src}-${index}`} className={index === 0 ? "sm:col-span-2" : ""}>
                <ImageFrame
                  src={item.src}
                  alt={item.caption ? formatReceptionCopy(item.caption) : `Dove Lawns photo ${index + 1}`}
                  label={item.caption ? formatReceptionCopy(item.caption) : undefined}
                  className={index === 0 ? "h-[380px] sm:h-[420px]" : "h-64 sm:h-72"}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
