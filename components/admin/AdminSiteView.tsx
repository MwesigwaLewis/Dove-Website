"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { upload as uploadToBlob } from "@vercel/blob/client";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  Menu,
  Monitor,
  Pencil,
  Phone,
  Save,
  Smartphone,
  Tablet,
  Trees,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { ContentData, GalleryImage, ImageMap } from "@/types";
import { DEFAULT_CONTENT, DEFAULT_IMAGES, EMAIL, LANDMARK, LOCATION, PHONE_DISPLAY } from "@/lib/constants";
import { getImageExtension, validateImage } from "@/lib/imageValidation";

interface BlobImage {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
}

type PageKey = "home" | "about" | "lawns" | "accommodation" | "gallery" | "contact";
type DeviceMode = "desktop" | "tablet" | "mobile";
type EditTarget =
  | { type: "text"; key: keyof ContentData; label: string; page: string; fieldType?: "text" | "textarea" | "list" }
  | { type: "image"; key: keyof ImageMap; label: string; page: string }
  | { type: "contact"; field: "warden" | "email" | "location" | "mapAddress"; label: string; page: string }
  | { type: "gallery"; label: string; page: string };

const PAGE_META: Record<PageKey, { label: string; path: string }> = {
  home: { label: "Home", path: "/" },
  about: { label: "About", path: "/about" },
  lawns: { label: "Lawns & Events", path: "/lawns" },
  accommodation: { label: "Accommodation", path: "/accommodation" },
  gallery: { label: "Gallery", path: "/gallery" },
  contact: { label: "Contact", path: "/contact" },
};

const IMAGE_LABELS: Record<string, string> = {
  hero: "Homepage hero photo",
  about: "About page photo",
  lawns: "Lawns & Events photo",
  accommodation: "Accommodation photo",
  contact: "Contact page photo",
};

const textTarget = (key: keyof ContentData, label: string, page: string, fieldType?: Extract<EditTarget, { type: "text" }>["fieldType"]): EditTarget => ({ type: "text", key, label, page, fieldType });

const SiteEditModeContext = createContext(false);

function Editable({ target, selected, onEdit, children, className = "" }: { target: EditTarget; selected: boolean; onEdit: (target: EditTarget) => void; children: React.ReactNode; className?: string }) {
  const editMode = useContext(SiteEditModeContext);
  return (
    <div className={`group relative ${selected ? "z-20" : ""} ${className}`}>
      {editMode ? <div className={`pointer-events-none absolute -inset-2 rounded-lg border-2 border-dashed transition-opacity ${selected ? "border-dove-cyan opacity-100" : "border-dove-cyan opacity-0 group-hover:opacity-100"}`} /> : null}
      {editMode ? <button
        type="button"
        onClick={(event) => { event.preventDefault(); event.stopPropagation(); onEdit(target); }}
        className={`absolute right-1 top-1 z-30 inline-flex items-center gap-1 rounded-md bg-dove-green px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm transition-opacity ${selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
      >
        <Pencil className="h-3 w-3" /> Edit
      </button> : null}
      {children}
    </div>
  );
}

function EditableImage({ target, src, alt, selected, onEdit, className = "" }: { target: EditTarget; src: string; alt: string; selected: boolean; onEdit: (target: EditTarget) => void; className?: string }) {
  return (
    <Editable target={target} selected={selected} onEdit={onEdit} className={`overflow-hidden ${className}`}>
      <div className="relative h-full min-h-[220px] w-full">
        <Image src={src} alt={alt} fill sizes="(max-width: 900px) 100vw, 70vw" className="object-cover" />
      </div>
    </Editable>
  );
}

export default function AdminSiteView() {
  const [content, setContent] = useState<ContentData>(DEFAULT_CONTENT);
  const [images, setImages] = useState<ImageMap>(DEFAULT_IMAGES);
  const [uploadedImages, setUploadedImages] = useState<BlobImage[]>([]);
  const [page, setPage] = useState<PageKey>("home");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [selected, setSelected] = useState<EditTarget | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [pageMenuOpen, setPageMenuOpen] = useState(false);
  const [previewNavOpen, setPreviewNavOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    try {
      const [contentRes, imagesRes, listRes] = await Promise.all([
        fetch("/api/content"),
        fetch("/api/images"),
        fetch("/api/images/list"),
      ]);
      const contentData = contentRes.ok ? await contentRes.json() : DEFAULT_CONTENT;
      const imagesData = imagesRes.ok ? await imagesRes.json() : { images: DEFAULT_IMAGES };
      const listData = listRes.ok ? await listRes.json() : { images: [] };
      setContent({ ...DEFAULT_CONTENT, ...contentData, contact: { ...DEFAULT_CONTENT.contact, ...(contentData.contact || {}) } });
      setImages({ ...DEFAULT_IMAGES, ...(imagesData.images || {}) });
      setUploadedImages(listData.images || []);
    } catch {
      toast.error("Could not load the site editor");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const saveAll = async () => {
    setSaving(true);
    try {
      const [contentRes, imagesRes] = await Promise.all([
        fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(content) }),
        fetch("/api/images", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(images) }),
      ]);
      if (!contentRes.ok || !imagesRes.ok) throw new Error("Save failed");
      setDirty(false);
      toast.success("Changes saved to the website");
    } catch {
      toast.error("Could not save changes. Check your storage configuration.");
    } finally {
      setSaving(false);
    }
  };

  const updateContent = (key: keyof ContentData, value: unknown) => {
    setContent((current) => ({ ...current, [key]: value }));
    setDirty(true);
  };

  const updateContact = (field: "warden" | "email" | "location" | "mapAddress", value: string) => {
    setContent((current) => ({ ...current, contact: { ...DEFAULT_CONTENT.contact, ...(current.contact || {}), [field]: value } }));
    setDirty(true);
  };

  const assignImage = (key: keyof ImageMap, url: string) => {
    setImages((current) => ({ ...current, [key]: url }));
    setDirty(true);
  };

  const handleUpload = async (file: File, assignKey?: keyof ImageMap) => {
    const validation = validateImage(file);
    if (!validation.valid) { toast.error(validation.error || "Invalid image"); return; }
    setUploading(true);
    try {
      const pathname = `dove-lawns/${crypto.randomUUID()}.${getImageExtension(file)}`;
      const blob = await uploadToBlob(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        multipart: true,
      });
      const uploaded: BlobImage = { url: blob.url, pathname: blob.pathname, size: file.size, uploadedAt: new Date().toISOString() };
      setUploadedImages((current) => [uploaded, ...current]);
      if (assignKey) assignImage(assignKey, blob.url);
      toast.success(assignKey ? `${IMAGE_LABELS[String(assignKey)]} updated` : "Photo uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const currentGallery = images.gallery || [];
  const currentPage = PAGE_META[page];
  const previewWidth = device === "desktop" ? "min(100%, 1180px)" : device === "tablet" ? "820px" : "390px";


  const renderInspector = () => {
    if (!selected) {
      return (
        <div className="flex h-full flex-col">
          <div className="border-b border-[#dbe6e0] px-5 py-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-dove-green/55">Site view</p>
            <h2 className="mt-1 font-display text-xl font-bold text-dove-green">{editMode ? "Select something to edit" : "Preview mode"}</h2>
          </div>
          <div className="space-y-4 p-5 text-sm leading-6 text-[#63746d]">
            <p>The preview is the website. Turn on <strong>Edit this site</strong> when you want to select a headline, paragraph, photo or contact detail and change it here.</p>
            <div className="border-l-2 border-dove-cyan pl-4 text-dove-green">Changes are live in this preview. Nothing is published until you press <strong>Save changes</strong>.</div>
            <div className="border-t border-[#e6eeea] pt-5">
              <p className="font-bold text-dove-green">Currently viewing</p>
              <p className="mt-1">{currentPage.label} <span className="text-dove-green/40">{currentPage.path}</span></p>
            </div>
          </div>
        </div>
      );
    }

    if (selected.type === "image") {
      const currentUrl = typeof images[selected.key] === "string" ? images[selected.key] as string : "";
      return (
        <InspectorShell title={selected.label} eyebrow={`${selected.page} / image`} onClose={() => setSelected(null)}>
          <div className="space-y-5">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#eef5f1]">
              {currentUrl ? <Image src={currentUrl} alt="Selected site image" fill className="object-cover" sizes="360px" /> : <div className="flex h-full items-center justify-center text-sm text-dove-green/50">No photo assigned</div>}
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 border border-dove-green bg-dove-green px-4 py-3 text-sm font-bold text-white hover:bg-dove-green-2">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload and use a new photo
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) handleUpload(file, selected.key); }} />
            </label>
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-dove-green/55">Choose uploaded photo</p>
              <div className="grid grid-cols-2 gap-2">
                {uploadedImages.length === 0 ? <p className="col-span-2 text-sm text-dove-green/50">No uploaded photos yet.</p> : uploadedImages.map((img) => (
                  <button key={img.url} type="button" onClick={() => assignImage(selected.key, img.url)} className={`relative aspect-[4/3] overflow-hidden border-2 ${currentUrl === img.url ? "border-dove-cyan" : "border-transparent"}`}>
                    <Image src={img.url} alt="Uploaded property photo" fill className="object-cover" sizes="170px" />
                    {currentUrl === img.url ? <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 bg-dove-green px-2 py-1 text-[10px] font-bold text-white"><Check className="h-3 w-3" /> In use</span> : null}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </InspectorShell>
      );
    }

    if (selected.type === "gallery") {
      return (
        <InspectorShell title="Gallery" eyebrow="Gallery / homepage + gallery page" onClose={() => setSelected(null)}>
          <GalleryInspector gallery={currentGallery} uploadedImages={uploadedImages} onChange={(gallery) => { setImages((current) => ({ ...current, gallery })); setDirty(true); }} />
        </InspectorShell>
      );
    }

    if (selected.type === "contact") {
      const contact = { ...DEFAULT_CONTENT.contact, ...(content.contact || {}) };
      const value = String(contact[selected.field] || "");
      return (
        <InspectorShell title={selected.label} eyebrow={`${selected.page} / contact`} onClose={() => setSelected(null)}>
          <Field label={selected.label}>
            <textarea rows={selected.field === "location" || selected.field === "mapAddress" ? 4 : 2} value={value} onChange={(e) => updateContact(selected.field, e.target.value)} className="editor-input" />
          </Field>
          <p className="mt-4 text-xs leading-5 text-dove-green/55">Changes appear immediately in the preview. Save when you&apos;re happy with them.</p>
        </InspectorShell>
      );
    }

    const value = content[selected.key];
    if (selected.fieldType === "list") {
      const list = Array.isArray(value) ? value : [];
      return (
        <InspectorShell title={selected.label} eyebrow={`${selected.page} / list`} onClose={() => setSelected(null)}>
          <Field label="One item per line">
            <textarea rows={10} value={list.join("\n")} onChange={(e) => updateContent(selected.key, e.target.value.split("\n").map((line) => line.trim()).filter(Boolean))} className="editor-input font-mono text-xs" />
          </Field>
          <p className="mt-4 text-xs leading-5 text-dove-green/55">Add, remove or reorder lines. The preview updates as you type.</p>
        </InspectorShell>
      );
    }

    return (
      <InspectorShell title={selected.label} eyebrow={`${selected.page} / text`} onClose={() => setSelected(null)}>
        <Field label={selected.label}>
          {selected.fieldType === "textarea" ? <textarea rows={9} value={String(value || "")} onChange={(e) => updateContent(selected.key, e.target.value)} className="editor-input" /> : <input value={String(value || "")} onChange={(e) => updateContent(selected.key, e.target.value)} className="editor-input" />}
        </Field>
        <p className="mt-4 text-xs leading-5 text-dove-green/55">This is the exact text region you selected in the site preview.</p>
      </InspectorShell>
    );
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#edf4f0]"><Loader2 className="h-8 w-8 animate-spin text-dove-green" /></div>;

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-[#dfe9e4] text-dove-ink">
      <header className="flex min-h-[64px] shrink-0 items-center gap-3 border-b border-white/10 bg-dove-green px-3 text-white sm:px-5">
        <Link href="/admin/dashboard" className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 hover:bg-white/10" title="Exit Site View"><ArrowLeft className="h-4 w-4" /></Link>
        <div className="hidden sm:block"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">Dove Lawns</p><p className="text-sm font-bold">Site View</p></div>
        <div className="h-7 w-px bg-white/15" />
        <div className="relative min-w-0 flex-1 sm:max-w-[430px]">
          <button type="button" onClick={() => setPageMenuOpen((open) => !open)} className="flex w-full items-center justify-between border border-white/15 bg-white/5 px-3 py-2 text-left text-sm font-bold hover:bg-white/10">
            <span>Viewing: {currentPage.label}</span><ChevronDown className="h-4 w-4" />
          </button>
          {pageMenuOpen ? <div className="absolute left-0 top-full z-[100] mt-2 w-full border border-white/10 bg-dove-green p-1 shadow-2xl">{Object.entries(PAGE_META).map(([key, meta]) => <button key={key} type="button" onClick={() => { setPage(key as PageKey); setPageMenuOpen(false); setSelected(null); }} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm ${page === key ? "bg-dove-cyan text-dove-green" : "text-white hover:bg-white/10"}`}>{meta.label}<span className="text-[10px] opacity-60">{meta.path}</span></button>)}</div> : null}
        </div>
        <div className="hidden items-center gap-1 border-l border-white/15 pl-3 md:flex">
          <DeviceButton icon={Monitor} active={device === "desktop"} label="Desktop" onClick={() => setDevice("desktop")} />
          <DeviceButton icon={Tablet} active={device === "tablet"} label="Tablet" onClick={() => setDevice("tablet")} />
          <DeviceButton icon={Smartphone} active={device === "mobile"} label="Mobile" onClick={() => setDevice("mobile")} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => { setEditMode((current) => !current); setSelected(null); }} className={`inline-flex items-center gap-2 border px-3 py-2 text-xs font-extrabold ${editMode ? "border-dove-cyan bg-dove-cyan text-dove-green" : "border-white/20 bg-white/5 text-white hover:bg-white/10"}`}><Pencil className="h-4 w-4" /> <span className="hidden sm:inline">{editMode ? "Editing on" : "Edit this site"}</span><span className="sm:hidden">{editMode ? "Edit on" : "Edit"}</span></button>
          <button type="button" onClick={saveAll} disabled={saving || !dirty} className="inline-flex items-center gap-2 bg-dove-cyan px-3 py-2 text-xs font-extrabold text-dove-green disabled:cursor-not-allowed disabled:opacity-45 sm:px-4">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}<span className="hidden sm:inline">{saving ? "Saving…" : dirty ? "Save changes" : "Saved"}</span></button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[190px] shrink-0 border-r border-[#cddbd4] bg-[#eef4f1] p-3 lg:block">
          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Pages</p>
          <div className="space-y-1">{Object.entries(PAGE_META).map(([key, meta]) => <button key={key} type="button" onClick={() => { setPage(key as PageKey); setSelected(null); }} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-bold ${page === key ? "bg-dove-green text-white" : "text-dove-green hover:bg-white"}`}>{meta.label}<span className="text-[10px] opacity-50">{meta.path}</span></button>)}</div>
          <div className="mt-8 border-t border-[#cddbd4] pt-4 px-2 text-xs leading-5 text-dove-green/55"><strong className="text-dove-green">Editing mode</strong><br />Site View starts as a preview. Turn on Edit this site when you want to edit from the page itself.</div>
        </aside>

        <main className="min-w-0 flex-1 overflow-auto p-3 sm:p-5 lg:p-7">
          <div className="mx-auto mb-3 flex max-w-[1180px] items-center justify-between gap-3 text-[11px] text-dove-green/55">
            <span>Site preview · {currentPage.path}</span>
            <span className="hidden sm:inline">Turn on Edit this site when you want to edit from the preview</span>
          </div>
          <div className="mx-auto overflow-hidden border border-[#c5d4cd] bg-white shadow-[0_20px_70px_rgba(11,61,46,0.14)] transition-all duration-300" style={{ maxWidth: previewWidth }}>
            <SiteEditModeContext.Provider value={editMode}><PreviewSite
              page={page}
              content={content}
              images={images}
              selected={selected}
              onEdit={setSelected}
              onPageChange={(next) => { setPage(next); setSelected(null); }}
              mobileNav={previewNavOpen}
              setMobileNav={setPreviewNavOpen}
            /></SiteEditModeContext.Provider>
          </div>
        </main>

        <aside className="hidden w-[360px] shrink-0 overflow-y-auto border-l border-[#cddbd4] bg-white lg:block">{renderInspector()}</aside>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-[#cddbd4] bg-white px-3 py-2 lg:hidden">
        <div className="min-w-0"><p className="truncate text-xs font-bold text-dove-green">{selected ? selected.label : "Site View"}</p><p className="text-[10px] text-dove-green/50">{selected ? "Editing selected area" : "Turn on Edit to edit from the preview"}</p></div>
        {selected ? <button type="button" onClick={() => setSelected(null)} className="inline-flex items-center gap-1 bg-dove-green px-3 py-2 text-xs font-bold text-white"><X className="h-3 w-3" /> Close</button> : <Link href="/admin/dashboard" className="text-xs font-bold text-dove-green">Exit</Link>}
      </div>
      {selected ? <div className="fixed inset-x-0 bottom-0 z-[120] max-h-[72vh] overflow-y-auto border-t border-[#cddbd4] bg-white shadow-2xl lg:hidden">{renderInspector()}</div> : null}
    </div>
  );
}

function InspectorShell({ title, eyebrow, onClose, children }: { title: string; eyebrow: string; onClose: () => void; children: React.ReactNode }) {
  return <div><div className="sticky top-0 z-10 border-b border-[#e1eae5] bg-white px-5 py-5"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-dove-green/50">{eyebrow}</p><h2 className="mt-1 font-display text-xl font-bold text-dove-green">{title}</h2></div><button type="button" onClick={onClose} className="border border-[#d9e4de] p-1.5 text-dove-green hover:bg-[#f2f7f4]"><X className="h-4 w-4" /></button></div></div><div className="p-5">{children}</div></div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-dove-green/60">{label}</span>{children}</label>; }
function DeviceButton({ icon: Icon, active, label, onClick }: { icon: React.ElementType; active: boolean; label: string; onClick: () => void }) { return <button type="button" onClick={onClick} title={label} className={`p-2 ${active ? "bg-dove-cyan text-dove-green" : "text-white/60 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" /></button>; }

function GalleryInspector({ gallery, uploadedImages, onChange }: { gallery: GalleryImage[]; uploadedImages: BlobImage[]; onChange: (gallery: GalleryImage[]) => void }) {
  const [captionIndex, setCaptionIndex] = useState<number | null>(null);
  const [caption, setCaption] = useState("");
  const saveCaption = () => { if (captionIndex === null) return; const next = [...gallery]; next[captionIndex] = { ...next[captionIndex], caption: caption.trim() }; onChange(next); setCaptionIndex(null); };
  return <div className="space-y-5">
    <div><p className="text-sm leading-6 text-dove-green/65">These photos are shown on the homepage gallery and the Gallery page. Drag ordering is kept in the main Photos area.</p></div>
    <div className="space-y-2">{gallery.map((item, index) => <div key={item.src} className="flex gap-3 border border-[#e1eae5] p-2"><div className="relative h-16 w-20 shrink-0 overflow-hidden bg-[#eef5f1]"><Image src={item.src} alt={item.caption || "Gallery image"} fill className="object-cover" sizes="80px" /></div><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-dove-green">{item.caption || `Gallery image ${index + 1}`}</p><div className="mt-2 flex gap-3 text-[11px]"><button type="button" onClick={() => { setCaptionIndex(index); setCaption(item.caption); }} className="font-bold text-dove-green underline">Edit label</button><button type="button" onClick={() => onChange(gallery.filter((_, i) => i !== index))} className="font-bold text-red-600">Remove</button></div></div></div>)}</div>
    <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-dove-green/55">Add uploaded photos</p><div className="grid grid-cols-2 gap-2">{uploadedImages.filter((img) => !gallery.some((g) => g.src === img.url)).map((img) => <button type="button" key={img.url} onClick={() => onChange([...gallery, { src: img.url, caption: "" }])} className="relative aspect-[4/3] overflow-hidden"><Image src={img.url} alt="Uploaded" fill className="object-cover" sizes="160px" /><span className="absolute bottom-1 left-1 bg-dove-green px-2 py-1 text-[10px] font-bold text-white">Add</span></button>)}</div></div>
    {captionIndex !== null ? <div className="border border-dove-cyan bg-[#f4ffff] p-3"><Field label="Gallery label"><input autoFocus value={caption} onChange={(e) => setCaption(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveCaption(); if (e.key === "Escape") setCaptionIndex(null); }} className="editor-input" /></Field><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setCaptionIndex(null)} className="border border-dove-green/15 px-3 py-2 text-xs font-bold text-dove-green">Cancel</button><button type="button" onClick={saveCaption} className="bg-dove-green px-3 py-2 text-xs font-bold text-white">Save label</button></div></div> : null}
  </div>;
}

function PreviewSite({ page, content, images, selected, onEdit, onPageChange, mobileNav, setMobileNav }: { page: PageKey; content: ContentData; images: ImageMap; selected: EditTarget | null; onEdit: (target: EditTarget) => void; onPageChange: (page: PageKey) => void; mobileNav: boolean; setMobileNav: (open: boolean) => void }) {
  const nav = Object.entries(PAGE_META);
  const go = (key: PageKey) => { onPageChange(key); setMobileNav(false); };
  const contact = { ...DEFAULT_CONTENT.contact, ...(content.contact || {}) };
  const hero = typeof images.hero === "string" ? images.hero : DEFAULT_IMAGES.hero;
  const about = typeof images.about === "string" ? images.about : DEFAULT_IMAGES.about;
  const lawns = typeof images.lawns === "string" ? images.lawns : DEFAULT_IMAGES.lawns;
  const accommodation = typeof images.accommodation === "string" ? images.accommodation : DEFAULT_IMAGES.accommodation;
  const contactImage = typeof images.contact === "string" ? images.contact : DEFAULT_IMAGES.contact;
  const gallery = images.gallery?.length ? images.gallery : DEFAULT_IMAGES.gallery;

  return <div className="min-h-[700px] bg-white font-sans text-dove-ink">
    <div className="bg-dove-green px-5 py-2 text-center text-[10px] font-bold tracking-[0.08em] text-white">{content.announcements || ""}</div>
    <header className="sticky top-0 z-40 border-b border-white/10 bg-dove-green text-white">
      <div className="flex min-h-[74px] items-center justify-between gap-4 px-5">
        <button type="button" onClick={() => go("home")} className="flex items-center gap-2 text-left"><div className="flex h-10 w-10 items-center justify-center bg-dove-cyan text-dove-green"><Trees className="h-5 w-5" /></div><span><span className="block font-display text-base font-bold leading-none">Dove Lawns</span><span className="mt-1 block text-[9px] uppercase tracking-[0.13em] text-white/60">& Accommodation</span></span></button>
        <nav className="hidden items-center gap-1 md:flex">{nav.map(([key, meta]) => <button type="button" key={key} onClick={() => go(key as PageKey)} className={`px-2.5 py-2 text-xs font-bold ${page === key ? "bg-dove-cyan text-dove-green" : "text-white/75 hover:text-white"}`}>{meta.label}</button>)}</nav>
        <div className="hidden items-center gap-2 lg:flex"><a href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`} onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-2 text-[11px] font-bold"><Phone className="h-3.5 w-3.5" />{PHONE_DISPLAY}</a><button type="button" onClick={() => go("contact")} className="bg-dove-cyan px-3 py-2 text-[11px] font-extrabold text-dove-green">Enquire</button></div>
        <button type="button" onClick={() => setMobileNav(!mobileNav)} className="border border-white/15 p-2 md:hidden"><Menu className="h-5 w-5" /></button>
      </div>
      {mobileNav ? <div className="border-t border-white/10 bg-dove-green px-5 py-3 md:hidden">{nav.map(([key, meta]) => <button key={key} type="button" onClick={() => go(key as PageKey)} className={`block w-full px-3 py-2.5 text-left text-sm font-bold ${page === key ? "bg-dove-cyan text-dove-green" : "text-white"}`}>{meta.label}</button>)}</div> : null}
    </header>

    {page === "home" ? <HomePreview content={content} images={{ hero, lawns, accommodation }} selected={selected} onEdit={onEdit} onPageChange={go} gallery={gallery} /> : null}
    {page === "about" ? <AboutPreview content={content} image={about} selected={selected} onEdit={onEdit} /> : null}
    {page === "lawns" ? <LawnsPreview content={content} image={lawns} selected={selected} onEdit={onEdit} /> : null}
    {page === "accommodation" ? <AccommodationPreview content={content} image={accommodation} selected={selected} onEdit={onEdit} /> : null}
    {page === "gallery" ? <GalleryPreview gallery={gallery} selected={selected} onEdit={onEdit} /> : null}
    {page === "contact" ? <ContactPreview content={content} image={contactImage} selected={selected} onEdit={onEdit} /> : null}

    <footer className="bg-dove-green px-5 py-10 text-white"><div className="grid gap-8 md:grid-cols-3"><div><p className="font-display text-lg font-bold">Dove Lawns</p><p className="mt-2 max-w-sm text-xs leading-5 text-white/60">A welcoming destination for memorable events and comfortable self-contained accommodation in Gayaza–Bulamu, Wakiso.</p></div><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-dove-cyan">Explore</p><div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/65">{nav.slice(1).map(([key, meta]) => <button key={key} type="button" onClick={() => go(key as PageKey)} className="text-left hover:text-white">{meta.label}</button>)}</div></div><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-dove-cyan">Contact</p><p className="mt-3 text-xs leading-5 text-white/65">{contact.location || `${LOCATION} — ${LANDMARK}`}<br />{contact.warden || PHONE_DISPLAY}<br />{contact.email || EMAIL}</p></div></div></footer>
  </div>;
}


function HomePreview({ content, images, selected, onEdit, onPageChange, gallery }: { content: ContentData; images: { hero: string; lawns: string; accommodation: string }; selected: EditTarget | null; onEdit: (target: EditTarget) => void; onPageChange: (page: PageKey) => void; gallery: GalleryImage[] }) {
  const uses = content.lawnUses || [];
  return <main>
    <section className="bg-dove-cyan-soft px-5 py-12 sm:py-16"><div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center"><div><Editable target={textTarget("heroTitle", "Hero headline", "Home", "text")} selected={targetMatch(selected, textTarget("heroTitle", "Hero headline", "Home", "text"))} onEdit={onEdit}><h1 className="font-display text-4xl font-extrabold leading-[1.03] tracking-[-0.04em] text-dove-green sm:text-5xl">{content.heroTitle}</h1></Editable><Editable target={textTarget("heroSubtitle", "Hero supporting text", "Home", "textarea")} selected={targetMatch(selected, textTarget("heroSubtitle", "Hero supporting text", "Home", "textarea"))} onEdit={onEdit}><p className="mt-5 text-base leading-7 text-dove-green/70">{content.heroSubtitle}</p></Editable><div className="mt-6 flex flex-wrap gap-2"><button type="button" onClick={() => onPageChange("contact")} className="bg-dove-green px-4 py-3 text-xs font-bold text-white">Check availability <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></button><button type="button" onClick={() => onPageChange("contact")} className="border border-dove-green/20 bg-white px-4 py-3 text-xs font-bold text-dove-green">Enquire on WhatsApp</button></div><div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-bold text-dove-green/65"><span><Trees className="mr-1 inline h-3.5 w-3.5" /> Event-ready lawns</span><span><BedDouble className="mr-1 inline h-3.5 w-3.5" /> Self-contained rooms</span></div></div><EditableImage target={{ type: "image", key: "hero", label: "Homepage hero photo", page: "Home" }} src={images.hero} alt="Dove Lawns" selected={targetMatch(selected, { type: "image", key: "hero", label: "Homepage hero photo", page: "Home" })} onEdit={onEdit} className="h-[320px] sm:h-[430px]" /></div></section>
    <section className="px-5 py-12"><Editable target={textTarget("introText", "Homepage introduction", "Home", "textarea")} selected={targetMatch(selected, textTarget("introText", "Homepage introduction", "Home", "textarea"))} onEdit={onEdit}><div className="grid gap-6 md:grid-cols-[0.65fr_1.35fr]"><h2 className="font-display text-2xl font-bold text-dove-green">A setting for your gathering.</h2><p className="text-sm leading-7 text-dove-green/65">{content.introText}</p></div></Editable></section>
    <section className="bg-dove-green px-5 py-12 text-white"><div className="grid gap-7 md:grid-cols-2"><EditableImage target={{ type: "image", key: "lawns", label: "Lawns & Events photo", page: "Home" }} src={images.lawns} alt="Lawns" selected={targetMatch(selected, { type: "image", key: "lawns", label: "Lawns & Events photo", page: "Home" })} onEdit={onEdit} className="h-[320px]" /><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">Lawns & Events</p><h2 className="mt-2 font-display text-3xl font-bold">Your occasion deserves a place that feels special.</h2><Editable target={textTarget("lawnsIntro", "Lawns introduction", "Home", "textarea")} selected={targetMatch(selected, textTarget("lawnsIntro", "Lawns introduction", "Home", "textarea"))} onEdit={onEdit}><p className="mt-4 text-sm leading-6 text-white/70">{content.lawnsIntro}</p></Editable><Editable target={textTarget("lawnUses", "Events we accommodate", "Home", "list")} selected={targetMatch(selected, textTarget("lawnUses", "Events we accommodate", "Home", "list"))} onEdit={onEdit}><div className="mt-5 grid grid-cols-2 gap-2">{uses.slice(0, 6).map((use) => <div key={use} className="border border-white/10 px-3 py-3 text-xs font-bold text-white/85">{use}</div>)}</div></Editable><button type="button" onClick={() => onPageChange("lawns")} className="mt-6 bg-dove-cyan px-4 py-3 text-xs font-extrabold text-dove-green">Explore the lawns</button></div></div></section>
    <section className="px-5 py-12"><div className="grid gap-7 md:grid-cols-2"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/55">Accommodation</p><h2 className="mt-2 font-display text-3xl font-bold text-dove-green">Stay comfortably, without overcomplicating it.</h2><Editable target={textTarget("accommodationText", "Accommodation introduction", "Home", "textarea")} selected={targetMatch(selected, textTarget("accommodationText", "Accommodation introduction", "Home", "textarea"))} onEdit={onEdit}><p className="mt-4 text-sm leading-7 text-dove-green/65">{content.accommodationText}</p></Editable><button type="button" onClick={() => onPageChange("accommodation")} className="mt-5 border border-dove-green/20 px-4 py-3 text-xs font-bold text-dove-green">See accommodation</button></div><EditableImage target={{ type: "image", key: "accommodation", label: "Accommodation photo", page: "Home" }} src={images.accommodation} alt="Accommodation" selected={targetMatch(selected, { type: "image", key: "accommodation", label: "Accommodation photo", page: "Home" })} onEdit={onEdit} className="h-[310px]" /></div></section>
    <section className="bg-dove-cyan-soft px-5 py-12"><Editable target={{ type: "gallery", label: "Homepage gallery", page: "Home" }} selected={targetMatch(selected, { type: "gallery", label: "Homepage gallery", page: "Home" })} onEdit={onEdit}><div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/55">Gallery</p><h2 className="mt-2 font-display text-2xl font-bold text-dove-green">A glimpse of Dove.</h2></div><button type="button" onClick={() => onPageChange("gallery")} className="text-xs font-bold text-dove-green underline">View all</button></div><div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">{gallery.slice(0, 4).map((item) => <div key={item.src} className="relative aspect-[4/3] overflow-hidden"><Image src={item.src} alt={item.caption || "Dove"} fill className="object-cover" sizes="200px" /></div>)}</div></Editable></section>
  </main>;
}

function PageHero({ title, eyebrow, subtitle, image, imageTarget, selected, onEdit }: { title: string; eyebrow: string; subtitle: string; image: string; imageTarget?: EditTarget; selected?: EditTarget | null; onEdit?: (target: EditTarget) => void }) { return <section className="bg-dove-green px-5 py-10 text-white"><div className="grid gap-6 md:grid-cols-[1fr_0.7fr] md:items-center"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">{eyebrow}</p><h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">{subtitle}</p></div>{imageTarget && onEdit ? <EditableImage target={imageTarget} src={image} alt={title} selected={targetMatch(selected || null, imageTarget)} onEdit={onEdit} className="h-44" /> : <div className="relative h-44 overflow-hidden"><Image src={image} alt={title} fill className="object-cover" sizes="400px" /></div>}</div></section>; }

function AboutPreview({ content, image, selected, onEdit }: { content: ContentData; image: string; selected: EditTarget | null; onEdit: (target: EditTarget) => void }) { const target = textTarget("aboutText", "About us story", "About", "textarea"); const values = content.coreValues || []; return <main><PageHero eyebrow="Our story" title="A welcoming place, thoughtfully put together." subtitle="Dove Lawns & Accommodation brings events and comfortable stays together in Gayaza–Bulamu, Wakiso." image={image} imageTarget={{ type: "image", key: "about", label: "About page hero photo", page: "About" }} selected={selected} onEdit={onEdit} /><section className="px-5 py-12"><div className="grid gap-7 md:grid-cols-2"><EditableImage target={{ type: "image", key: "about", label: "About page photo", page: "About" }} src={image} alt="About Dove" selected={targetMatch(selected, { type: "image", key: "about", label: "About page photo", page: "About" })} onEdit={onEdit} className="h-[320px]" /><Editable target={target} selected={targetMatch(selected, target)} onEdit={onEdit}><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/55">Who we are</p><h2 className="mt-2 font-display text-3xl font-bold text-dove-green">Simple hospitality with room for memorable moments.</h2><p className="mt-4 text-sm leading-7 text-dove-green/65">{content.aboutText}</p><div className="mt-5 border-l-2 border-dove-cyan pl-4 text-xs leading-6 text-dove-green/65">{content.contact?.location || `${LOCATION} — ${LANDMARK}`}</div></div></Editable></div></section><section className="bg-dove-cyan-soft px-5 py-12"><Editable target={textTarget("coreValues", "Brand values", "About", "list")} selected={targetMatch(selected, textTarget("coreValues", "Brand values", "About", "list"))} onEdit={onEdit}><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/55">What guides us</p><h2 className="mt-2 font-display text-2xl font-bold text-dove-green">The Dove way.</h2><div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-5">{values.map((value) => <div key={value} className="border border-dove-green/10 bg-white px-3 py-4 text-xs font-bold text-dove-green">{value}</div>)}</div></Editable></section></main>; }

function LawnsPreview({ content, image, selected, onEdit }: { content: ContentData; image: string; selected: EditTarget | null; onEdit: (target: EditTarget) => void }) { const intro = textTarget("lawnsIntro", "Lawns introduction", "Lawns & Events", "textarea"); const usesTarget = textTarget("lawnUses", "Events we accommodate", "Lawns & Events", "list"); const amenitiesTarget = textTarget("lawnAmenities", "Lawn facilities", "Lawns & Events", "list"); return <main><PageHero eyebrow="Lawns & Events" title="A flexible outdoor setting for occasions big and small." subtitle="Bring your people together in a green, welcoming space that can work for celebrations, meetings and special moments." image={image} imageTarget={{ type: "image", key: "lawns", label: "Lawns & Events hero photo", page: "Lawns & Events" }} selected={selected} onEdit={onEdit} /><section className="px-5 py-12"><div className="grid gap-7 md:grid-cols-[1.1fr_0.9fr]"><div><Editable target={intro} selected={targetMatch(selected, intro)} onEdit={onEdit}><p className="text-sm leading-7 text-dove-green/65">{content.lawnsIntro}</p></Editable><Editable target={usesTarget} selected={targetMatch(selected, usesTarget)} onEdit={onEdit}><div className="mt-6 grid grid-cols-2 gap-2">{(content.lawnUses || []).map((use) => <div key={use} className="border border-dove-green/10 px-3 py-4 text-xs font-bold text-dove-green">{use}</div>)}</div></Editable></div><EditableImage target={{ type: "image", key: "lawns", label: "Lawns & Events photo", page: "Lawns & Events" }} src={image} alt="Lawns" selected={targetMatch(selected, { type: "image", key: "lawns", label: "Lawns & Events photo", page: "Lawns & Events" })} onEdit={onEdit} className="h-[360px]" /></div></section><section className="bg-dove-green px-5 py-12 text-white"><Editable target={amenitiesTarget} selected={targetMatch(selected, amenitiesTarget)} onEdit={onEdit}><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">Useful facilities</p><h2 className="mt-2 font-display text-3xl font-bold">Everything you need for a smoother day.</h2><div className="mt-5 grid grid-cols-2 gap-2">{(content.lawnAmenities || []).map((item) => <div key={item} className="border border-white/10 px-3 py-4 text-xs font-bold text-white/80">{item}</div>)}</div></Editable></section></main>; }

function AccommodationPreview({ content, image, selected, onEdit }: { content: ContentData; image: string; selected: EditTarget | null; onEdit: (target: EditTarget) => void }) { const textTargetA = textTarget("accommodationText", "Accommodation introduction", "Accommodation", "textarea"); const amenities = textTarget("accommodationAmenities", "Room amenities", "Accommodation", "list"); return <main><PageHero eyebrow="Accommodation" title="Comfortable self-contained rooms for a restful stay." subtitle="A practical, welcoming place to stay in Gayaza–Bulamu — especially convenient when you have an event at Dove." image={image} imageTarget={{ type: "image", key: "accommodation", label: "Accommodation hero photo", page: "Accommodation" }} selected={selected} onEdit={onEdit} /><section className="px-5 py-12"><div className="grid gap-7 md:grid-cols-2"><EditableImage target={{ type: "image", key: "accommodation", label: "Accommodation photo", page: "Accommodation" }} src={image} alt="Accommodation" selected={targetMatch(selected, { type: "image", key: "accommodation", label: "Accommodation photo", page: "Accommodation" })} onEdit={onEdit} className="h-[370px]" /><div><Editable target={textTargetA} selected={targetMatch(selected, textTargetA)} onEdit={onEdit}><p className="text-sm leading-7 text-dove-green/65">{content.accommodationText}</p></Editable><Editable target={amenities} selected={targetMatch(selected, amenities)} onEdit={onEdit}><div className="mt-6 grid grid-cols-2 gap-2">{(content.accommodationAmenities || []).map((item) => <div key={item} className="border border-dove-green/10 px-3 py-4 text-xs font-bold text-dove-green">{item}</div>)}</div></Editable></div></div></section></main>; }

function GalleryPreview({ gallery, selected, onEdit }: { gallery: GalleryImage[]; selected: EditTarget | null; onEdit: (target: EditTarget) => void }) { const target = { type: "gallery" as const, label: "Gallery", page: "Gallery" }; return <main><section className="bg-dove-green px-5 py-12 text-white"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-cyan">Gallery</p><h1 className="mt-2 font-display text-4xl font-extrabold">A glimpse of Dove.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Show visitors the lawns, celebrations and comfortable spaces they can expect.</p></section><section className="px-5 py-12"><Editable target={target} selected={targetMatch(selected, target)} onEdit={onEdit}><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{gallery.map((item) => <figure key={item.src} className="group"><div className="relative aspect-[4/3] overflow-hidden"><Image src={item.src} alt={item.caption || "Dove Lawns"} fill className="object-cover" sizes="300px" /></div><figcaption className="pt-2 text-xs font-bold text-dove-green">{item.caption}</figcaption></figure>)}</div></Editable></section></main>; }

function ContactPreview({ content, image, selected, onEdit }: { content: ContentData; image: string; selected: EditTarget | null; onEdit: (target: EditTarget) => void }) { const contact = { ...DEFAULT_CONTENT.contact, ...(content.contact || {}) }; const fields: Array<EditTarget & { type: "contact" }> = [{ type: "contact", field: "warden", label: "Phone number", page: "Contact" }, { type: "contact", field: "email", label: "Email address", page: "Contact" }, { type: "contact", field: "location", label: "Location text", page: "Contact" }, { type: "contact", field: "mapAddress", label: "Map address", page: "Contact" }]; return <main><PageHero eyebrow="Get in touch" title="A quick enquiry is all it takes." subtitle="Whether you are arranging an event or looking for a comfortable room, contact us and we will guide you on the next step." image={image} imageTarget={{ type: "image", key: "contact", label: "Contact hero photo", page: "Contact" }} selected={selected} onEdit={onEdit} /><section className="px-5 py-12"><div className="grid gap-6 md:grid-cols-2"><div className="space-y-2">{fields.slice(0, 3).map((field) => <Editable key={field.field} target={field} selected={targetMatch(selected, field)} onEdit={onEdit}><div className="border border-dove-green/10 px-4 py-4"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-dove-green/45">{field.label}</p><p className="mt-1 text-sm font-bold text-dove-green">{String(contact[field.field] || "")}</p></div></Editable>)}<EditableImage target={{ type: "image", key: "contact", label: "Contact page photo", page: "Contact" }} src={image} alt="Dove location" selected={targetMatch(selected, { type: "image", key: "contact", label: "Contact page photo", page: "Contact" })} onEdit={onEdit} className="mt-3 h-[220px]" /></div><div className="border border-dove-green/10 p-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Find us</p><h2 className="mt-2 font-display text-2xl font-bold text-dove-green">Near St Luke Bulamu Church of Uganda.</h2><Editable target={fields[3]} selected={targetMatch(selected, fields[3])} onEdit={onEdit}><p className="mt-4 text-sm leading-6 text-dove-green/65">{contact.mapAddress || "St Luke Bulamu Church of Uganda, Gayaza-Bulamu, Wakiso, Uganda"}</p></Editable><div className="mt-6 flex h-48 items-center justify-center bg-dove-cyan-soft text-center text-xs font-bold text-dove-green/55"><MapPin className="mr-2 h-5 w-5" /> Map preview</div></div></div></section></main>; }

function targetMatch(a: EditTarget | null, b: EditTarget) { return Boolean(a && JSON.stringify(a) === JSON.stringify(b)); }
