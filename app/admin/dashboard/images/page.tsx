"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { upload as uploadToBlob } from "@vercel/blob/client";
import { Check, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { ImageMap } from "@/types";
import { DEFAULT_IMAGES } from "@/lib/constants";
import { getImageExtension, validateImage } from "@/lib/imageValidation";

interface BlobImage { url: string; pathname: string; size: number; uploadedAt: string; }
const SECTIONS: { key: keyof ImageMap; label: string; path: string; description: string }[] = [
  { key: "hero", label: "Homepage hero", path: "/", description: "The first large photo visitors see." },
  { key: "heroMobile", label: "Homepage hero — mobile", path: "/ (mobile)", description: "Optional portrait photo for phones. If unset, the desktop hero is used." },
  { key: "about", label: "About page", path: "/about", description: "About page header and story photo." },
  { key: "lawns", label: "Lawns & Events", path: "/lawns", description: "Main lawn and event imagery." },
  { key: "accommodation", label: "Accommodation", path: "/accommodation", description: "Room and stay imagery." },
  { key: "contact", label: "Contact page", path: "/contact", description: "Location/contact imagery when the map is not used." },
];

export default function ImagesPage() {
  const [images, setImages] = useState<ImageMap>(DEFAULT_IMAGES);
  const [uploaded, setUploaded] = useState<BlobImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pickFor, setPickFor] = useState<keyof ImageMap | null>(null);
  const [galleryEdit, setGalleryEdit] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setLoadError("");
      const [imagesResponse, libraryResponse] = await Promise.all([
        fetch("/api/images"),
        fetch("/api/images/list"),
      ]);
      if (!imagesResponse.ok || !libraryResponse.ok) {
        const failedResponse = !imagesResponse.ok ? imagesResponse : libraryResponse;
        const errorData = await failedResponse.json().catch(() => ({}));
        throw new Error(errorData.error || "Could not load the photo library");
      }

      const [imagesData, libraryData] = await Promise.all([
        imagesResponse.json(),
        libraryResponse.json(),
      ]);
      setImages({ ...DEFAULT_IMAGES, ...(imagesData.images || {}) });
      setUploaded(libraryData.images || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load the photo library";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (next: ImageMap, message = "Photo settings saved") => { try { const r = await fetch("/api/images", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) }); if (!r.ok) throw new Error(); setImages(next); toast.success(message); } catch { toast.error("Could not save photo settings"); } };
  const upload = async (file: File, assign?: keyof ImageMap) => {
    const valid = validateImage(file);
    if (!valid.valid) { toast.error(valid.error || "Invalid image"); return; }
    setUploading(true);
    try {
      const pathname = `dove-lawns/${crypto.randomUUID()}.${getImageExtension(file)}`;
      const blob = await uploadToBlob(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        multipart: true,
      });
      setUploaded((current) => [{ url: blob.url, pathname: blob.pathname, size: file.size, uploadedAt: new Date().toISOString() }, ...current]);
      if (assign) await save({ ...images, [assign]: blob.url }, `${SECTIONS.find((section) => section.key === assign)?.label} photo updated`);
      else toast.success("Photo uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const deleteImage = async (url: string) => { if (!confirm("Delete this photo permanently?")) return; setDeleting(url); try { const r = await fetch("/api/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) }); if (!r.ok) throw new Error(); setUploaded((current) => current.filter((x) => x.url !== url)); const next = { ...images }; (Object.keys(next) as (keyof ImageMap)[]).forEach((key) => { if (next[key] === url) delete next[key]; }); if (next.gallery) next.gallery = next.gallery.filter((g) => g.src !== url); await save(next, "Photo deleted"); } catch { toast.error("Could not delete photo"); } finally { setDeleting(null); } };
  const addGallery = (url: string) => { if ((images.gallery || []).some((g) => g.src === url)) return; save({ ...images, gallery: [...(images.gallery || []), { src: url, caption: "" }] }, "Added to gallery"); };
  const removeGallery = (url: string) => save({ ...images, gallery: (images.gallery || []).filter((g) => g.src !== url) }, "Removed from gallery");

  if (loading) return <div className="flex h-72 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-dove-green" /></div>;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-[#d8e4de] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Photos</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-dove-green">Site photography</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-dove-green/55">Upload real Dove photos once, then decide exactly where each one appears.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 bg-dove-green px-4 py-2.5 text-xs font-bold text-white">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); }} />
        </label>
      </div>

      {loadError ? (
        <div role="alert" className="flex flex-col justify-between gap-3 border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-800">{loadError}</p>
          <button type="button" onClick={() => { setLoading(true); load(); }} className="self-start border border-red-300 px-3 py-2 text-xs font-bold text-red-800 sm:self-auto">Try again</button>
        </div>
      ) : null}

      <section className="border border-[#d8e4de] bg-white">
        <div className="border-b border-[#e3ebe7] px-5 py-4">
          <p className="font-bold text-dove-green">Where photos appear</p>
          <p className="mt-1 text-xs text-dove-green/45">Each assignment below corresponds to a visible area on the public website.</p>
        </div>
        <div className="divide-y divide-[#e9efec]">
          {SECTIONS.map((section) => {
            const url = images[section.key] as string | undefined;
            const previewUrl = url || (section.key === "heroMobile" ? images.hero : undefined);

            return (
              <div key={String(section.key)} className="grid gap-4 p-4 sm:grid-cols-[170px_1fr_auto] sm:items-center">
                <div className={`relative overflow-hidden bg-[#eef5f1] ${section.key === "heroMobile" ? "aspect-[3/4] max-w-[127px]" : "aspect-[4/3]"} sm:h-[110px]`}>
                  {previewUrl ? <Image src={previewUrl} alt={section.label} fill className="object-cover" sizes="170px" /> : <div className="flex h-full items-center justify-center text-[11px] text-dove-green/40">Default placeholder</div>}
                  {!url && section.key === "heroMobile" && previewUrl ? <span className="absolute bottom-1 left-1 bg-dove-green px-1.5 py-1 text-[9px] font-bold text-white">Desktop fallback</span> : null}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-dove-green">{section.label}</p>
                    <span className="text-[10px] text-dove-green/35">{section.path}</span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-dove-green/50">{section.description}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => setPickFor(pickFor === section.key ? null : section.key)} className="border border-dove-green/15 px-3 py-2 text-[11px] font-bold text-dove-green">
                      {pickFor === section.key ? "Close choices" : url ? "Change photo" : "Choose photo"}
                    </button>
                    {url ? <button type="button" onClick={() => { const next = { ...images }; delete next[section.key]; save(next, "Photo assignment removed"); }} className="px-3 py-2 text-[11px] font-bold text-red-600">Remove</button> : null}
                  </div>
                  {pickFor === section.key ? (
                    uploaded.length ? (
                      <div className="mt-3 grid max-h-48 grid-cols-4 gap-2 overflow-y-auto">
                        {uploaded.map((image) => (
                          <button
                            type="button"
                            key={image.url}
                            onClick={() => { save({ ...images, [section.key]: image.url }, `${section.label} photo updated`); setPickFor(null); }}
                            className="relative aspect-square overflow-hidden border-2 border-transparent hover:border-dove-cyan"
                          >
                            <Image src={image.url} alt="Uploaded" fill className="object-cover" sizes="90px" />
                            {url === image.url ? <span className="absolute bottom-1 left-1 bg-dove-green px-1.5 py-1 text-[9px] font-bold text-white"><Check className="inline h-3 w-3" /> Current</span> : null}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 border border-dashed border-dove-green/20 bg-[#f7faf8] p-4">
                        <p className="text-xs font-bold text-dove-green">No uploaded photos yet</p>
                        <p className="mt-1 text-xs leading-5 text-dove-green/55">Upload a photo to your library first. It will appear here so you can select it.</p>
                        <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="mt-3 inline-flex items-center gap-2 bg-dove-green px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50">
                          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                          {uploading ? "Uploading photo…" : "Upload a photo"}
                        </button>
                      </div>
                    )
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

    <section className="border border-[#d8e4de] bg-white"><div className="flex items-center justify-between border-b border-[#e3ebe7] px-5 py-4"><div><p className="font-bold text-dove-green">Gallery</p><p className="mt-1 text-xs text-dove-green/45">The same gallery is used on the homepage and Gallery page.</p></div><button type="button" onClick={() => setGalleryEdit(!galleryEdit)} className="inline-flex items-center gap-2 border border-dove-green/15 px-3 py-2 text-[11px] font-bold text-dove-green"><Plus className="h-3.5 w-3.5" /> {galleryEdit ? "Done" : "Add photos"}</button></div><div className="p-5">{(images.gallery || []).length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{(images.gallery || []).map((item, i) => <div key={item.src} className="group border border-[#e4ece8] bg-white"><div className="relative aspect-[4/3]"><Image src={item.src} alt={item.caption || `Gallery ${i + 1}`} fill className="object-cover" /><button type="button" onClick={() => removeGallery(item.src)} className="absolute right-2 top-2 hidden bg-red-600 p-1.5 text-white group-hover:block"><X className="h-3.5 w-3.5" /></button><span className="absolute bottom-2 left-2 bg-dove-green px-1.5 py-1 text-[9px] font-bold text-white">{i + 1}</span></div><p className="truncate p-2 text-[11px] font-bold text-dove-green">{item.caption || "No label"}</p></div>)}</div> : <p className="py-8 text-center text-sm text-dove-green/45">No gallery photos yet.</p>}{galleryEdit ? <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#e4ece8] pt-5 sm:grid-cols-6">{uploaded.filter((img) => !(images.gallery || []).some((g) => g.src === img.url)).map((img) => <button key={img.url} type="button" onClick={() => addGallery(img.url)} className="relative aspect-square overflow-hidden"><Image src={img.url} alt="Uploaded" fill className="object-cover" sizes="100px" /><span className="absolute bottom-1 left-1 bg-dove-green px-1.5 py-1 text-[9px] font-bold text-white">Add</span></button>)}</div> : null}</div></section>

    <section className="border border-[#d8e4de] bg-white"><div className="border-b border-[#e3ebe7] px-5 py-4"><p className="font-bold text-dove-green">Uploaded library</p><p className="mt-1 text-xs text-dove-green/45">Files live in Vercel Blob. Deleting a photo also removes its current site assignments.</p></div>{uploaded.length ? <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-5">{uploaded.map((img) => <div key={img.url} className="group relative border border-[#e4ece8] bg-white"><div className="relative aspect-[4/3]"><Image src={img.url} alt="Uploaded Dove photo" fill className="object-cover" /></div><div className="p-2"><p className="truncate text-[10px] font-bold text-dove-green">{img.pathname.split("/").pop()}</p><p className="text-[10px] text-dove-green/40">{(img.size / 1024).toFixed(0)} KB</p></div><button type="button" onClick={() => deleteImage(img.url)} disabled={deleting === img.url} className="absolute right-2 top-2 hidden bg-red-600 p-1.5 text-white group-hover:block disabled:opacity-50">{deleting === img.url ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}</button></div>)}</div> : <div className="px-5 py-10 text-center text-sm text-dove-green/45">No photos uploaded yet.</div>}</section>
    </div>
  );
}
