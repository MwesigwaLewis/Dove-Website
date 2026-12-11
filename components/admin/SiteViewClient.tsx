"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft, Check, ExternalLink, Image as ImageIcon,
  Monitor, Pencil, RefreshCw, Save, Smartphone, Tablet, X, Loader2,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ContentData, ImageMap, UploadedImage } from "@/types";
import { DEFAULT_CONTENT } from "@/lib/constants";

type TargetType = "text" | "textarea" | "list" | "image" | "contact";
interface Target { key: string; label: string; type: TargetType; }

const TARGETS: Record<string, Target> = {
  heroTitle: { key: "heroTitle", label: "Homepage headline", type: "text" },
  heroSubtitle: { key: "heroSubtitle", label: "Homepage introduction", type: "textarea" },
  introText: { key: "introText", label: "Homepage body text", type: "textarea" },
  eventTypes: { key: "eventTypes", label: "Homepage occasions", type: "list" },
  aboutText: { key: "aboutText", label: "About description", type: "textarea" },
  coreValues: { key: "coreValues", label: "About values", type: "list" },
  accommodation: { key: "accommodation", label: "Accommodation features", type: "list" },
  lawnsDetails: { key: "lawnsDetails", label: "Lawns features", type: "list" },
  lawnUses: { key: "lawnUses", label: "Lawns uses", type: "list" },
  lawnAmenities: { key: "lawnAmenities", label: "Lawns amenities", type: "list" },
  lawnsIntro: { key: "lawnsIntro", label: "Lawns introduction", type: "textarea" },
  announcements: { key: "announcements", label: "Announcement bar", type: "textarea" },
  "contact.warden": { key: "contact.warden", label: "Phone number", type: "contact" },
  "contact.email": { key: "contact.email", label: "Email address", type: "contact" },
  "contact.location": { key: "contact.location", label: "Location", type: "contact" },
};

const IMAGE_LABELS: Record<string, string> = {
  hero: "Homepage hero image",
  about: "About page image",
  lawns: "Lawns & Events image",
  accommodation: "Accommodation image",
  contact: "Contact page image",
};

export default function SiteViewClient() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [selected, setSelected] = useState<Target | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [content, setContent] = useState<ContentData>({});
  const [images, setImages] = useState<ImageMap>({});
  const [uploaded, setUploaded] = useState<UploadedImage[]>([]);
  const [draft, setDraft] = useState("");
  const [imageDraft, setImageDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [ready, setReady] = useState(false);

  const loadData = async () => {
    try {
      const [c, i, list] = await Promise.all([
        fetch("/api/content").then(r => r.json()),
        fetch("/api/images").then(r => r.json()),
        fetch("/api/images/list").then(r => r.json()),
      ]);
      setContent(c || {});
      setImages(i?.images || {});
      setUploaded(list?.images || []);
    } catch { toast.error("Could not load site data"); }
  };

  useEffect(() => { loadData(); }, []);

  const injectBridge = () => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    setReady(true);
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.documentElement.classList.add("dove-admin-preview");
    if (!doc.getElementById("dove-admin-preview-style")) {
      const style = doc.createElement("style");
      style.id = "dove-admin-preview-style";
      style.textContent = `
        [data-admin-key] { outline: 1px solid transparent; outline-offset: 5px; cursor: pointer !important; transition: outline .16s ease, box-shadow .16s ease; }
        [data-admin-key]:hover { outline: 2px dashed #18DDE2 !important; box-shadow: 0 0 0 5px rgba(24,221,226,.10); }
        [data-admin-image] { cursor: pointer !important; }
      `;
      doc.head.appendChild(style);
    }
    if (doc.body.dataset.doveAdminBound === "1") return;
    doc.body.dataset.doveAdminBound = "1";
    doc.addEventListener("click", (event) => {
      const el = (event.target as HTMLElement)?.closest?.("[data-admin-key], [data-admin-image]") as HTMLElement | null;
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      const key = el.dataset.adminKey;
      const image = el.dataset.adminImage;
      iframe.contentWindow?.postMessage({ type: "DOVE_ADMIN_SELECT", key, image }, "*");
    }, true);
  };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type !== "DOVE_ADMIN_SELECT") return;
      if (event.data.image) {
        setSelected(null); setSelectedImage(event.data.image);
        setImageDraft(String(images[event.data.image as keyof ImageMap] || ""));
        return;
      }
      const target = TARGETS[event.data.key];
      if (!target) return;
      setSelectedImage(null); setSelected(target);
      setDraft(getValue(content, target.key));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [content, images]);

  const refresh = () => { setReady(false); iframeRef.current?.contentWindow?.location.reload(); };

  const saveContent = async () => {
    if (!selected) return;
    setSaving(true);
    const next = setValue(content, selected.key, selected.type === "list"
      ? draft.split("\n").map(s => s.trim()).filter(Boolean)
      : draft);
    try {
      const res = await fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      if (!res.ok) throw new Error();
      setContent(next);
      toast.success("Saved — the site preview is updated");
      setSelected(null);
      refresh();
    } catch { toast.error("Failed to save this change"); }
    finally { setSaving(false); }
  };

  const saveImage = async () => {
    if (!selectedImage) return;
    setSaving(true);
    const next = { ...images, [selectedImage]: imageDraft } as ImageMap;
    try {
      const res = await fetch("/api/images", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      if (!res.ok) throw new Error();
      setImages(next); toast.success("Image changed — preview refreshed"); setSelectedImage(null); refresh();
    } catch { toast.error("Failed to save the image"); }
    finally { setSaving(false); }
  };

  const frameWidth = device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px";

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#111816] text-white">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-[#14221c] px-4">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"><ArrowLeft className="h-4 w-4" /> Admin</Link>
        <div className="h-6 w-px bg-white/10" />
        <div><div className="text-sm font-bold">Site View</div><div className="text-[10px] uppercase tracking-[.18em] text-white/40">Edit directly on the website</div></div>
        <div className="ml-auto flex items-center gap-1 rounded-xl bg-white/5 p-1">
          <button onClick={() => setDevice("desktop")} className={`rounded-lg p-2 ${device === "desktop" ? "bg-white/10 text-secondary" : "text-white/50"}`} title="Desktop"><Monitor className="h-4 w-4" /></button>
          <button onClick={() => setDevice("tablet")} className={`rounded-lg p-2 ${device === "tablet" ? "bg-white/10 text-secondary" : "text-white/50"}`} title="Tablet"><Tablet className="h-4 w-4" /></button>
          <button onClick={() => setDevice("mobile")} className={`rounded-lg p-2 ${device === "mobile" ? "bg-white/10 text-secondary" : "text-white/50"}`} title="Mobile"><Smartphone className="h-4 w-4" /></button>
        </div>
        <button onClick={refresh} className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white" title="Refresh preview"><RefreshCw className="h-4 w-4" /></button>
        <Link href="/" target="_blank" className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white" title="Open live site"><ExternalLink className="h-4 w-4" /></Link>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="relative flex min-w-0 flex-1 justify-center overflow-auto bg-[#202824] p-4 md:p-6">
          {!ready && <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#202824]"><Loader2 className="h-7 w-7 animate-spin text-secondary" /></div>}
          <div className={`h-max min-h-full overflow-hidden bg-white shadow-2xl transition-all duration-300 ${device !== "desktop" ? "border border-white/10" : "w-full"}`} style={{ width: frameWidth }}>
            <iframe ref={iframeRef} src="/" title="Dove Lawns site editor preview" onLoad={injectBridge} className="block h-[calc(100vh-112px)] w-full border-0" />
          </div>
          <div className="pointer-events-none fixed bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/10 bg-[#14221c]/95 px-4 py-2 text-xs text-white/60 shadow-lg backdrop-blur">
            <Pencil className="mr-1.5 inline h-3.5 w-3.5 text-secondary" /> Click any highlighted text or image to edit it
          </div>
        </div>

        <aside className={`w-[360px] shrink-0 border-l border-white/10 bg-[#14221c] transition-all duration-300 ${selected || selectedImage ? "translate-x-0" : "translate-x-0"}`}>
          {selected || selectedImage ? (
            <div className="flex h-full flex-col">
              <div className="flex items-start justify-between border-b border-white/10 p-5">
                <div><div className="text-xs font-bold uppercase tracking-[.16em] text-secondary">Editing</div><h2 className="mt-1 text-lg font-semibold">{selected?.label || (selectedImage ? IMAGE_LABELS[selectedImage] || selectedImage : "Image")}</h2><p className="mt-1 text-xs text-white/45">Your changes are saved to the live site data.</p></div>
                <button onClick={() => {setSelected(null);setSelectedImage(null)}} className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {selected && <>
                  {selected.type === "list" ? <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={12} className="w-full resize-y rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-6 text-white outline-none focus:border-secondary" /> : <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={selected.type === "text" ? 4 : 8} className="w-full resize-y rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-6 text-white outline-none focus:border-secondary" />}
                  <div className="mt-4 rounded-xl bg-white/5 p-3 text-xs leading-5 text-white/50"><Check className="mr-1.5 inline h-3.5 w-3.5 text-secondary" /> This field is mapped to <code className="text-white/75">{selected.key}</code> in the site&apos;s content store.</div>
                </>}
                {selectedImage && <>
                  <div className="mb-4 overflow-hidden rounded-xl bg-black/20"><Image src={imageDraft || "/Logo/dove-icon.png"} alt="Current selection" width={560} height={176} className="h-44 w-full object-cover" /></div>
                  <label className="text-xs font-semibold text-white/60">Choose an uploaded image</label>
                  <div className="mt-2 grid max-h-64 grid-cols-2 gap-2 overflow-y-auto">
                    {uploaded.map(img => <button key={img.url} onClick={() => setImageDraft(img.url)} className={`overflow-hidden rounded-lg border-2 text-left ${imageDraft === img.url ? "border-secondary" : "border-transparent"}`}><Image src={img.url} alt="" width={160} height={80} className="h-20 w-full object-cover" /><span className="block truncate bg-black/40 px-2 py-1 text-[10px] text-white/70">{img.pathname.split("/").pop()}</span></button>)}
                  </div>
                  <label className="mt-5 block text-xs font-semibold text-white/60">Or paste an image URL</label>
                  <input value={imageDraft} onChange={e => setImageDraft(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs text-white outline-none focus:border-secondary" />
                  <Link href="/admin/dashboard/images" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"><ImageIcon className="h-3.5 w-3.5" /> Upload/manage images</Link>
                </>}
              </div>
              <div className="border-t border-white/10 p-5">
                <button onClick={selected ? saveContent : saveImage} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3 text-sm font-bold text-primary transition hover:bg-white disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving…" : "Save change"}</button>
                <button onClick={() => {setSelected(null);setSelectedImage(null)}} className="mt-2 w-full rounded-xl px-4 py-2 text-xs text-white/50 hover:bg-white/5 hover:text-white">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10"><Pencil className="h-6 w-6 text-secondary" /></div>
              <h2 className="mt-5 text-lg font-semibold">Edit the site in place</h2>
              <p className="mt-2 text-sm leading-6 text-white/45">Hover over the preview. Anything with an editor marker can be selected and changed without leaving the page.</p>
              <div className="mt-7 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left text-xs text-white/50"><span className="font-semibold text-white/75">Tip:</span> use the navigation inside the preview to move between Home, About, Lawns & Events, Accommodation, Gallery and Contact.</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function getValue(data: ContentData, key: string): string {
  if (key.startsWith("contact.")) return String(data.contact?.[key.split(".")[1] as "warden" | "email" | "location"] || "");
  const value = data[key as keyof ContentData];
  return Array.isArray(value) ? value.join("\n") : String(value ?? "");
}

function setValue(data: ContentData, key: string, value: string | string[]): ContentData {
  if (key.startsWith("contact.")) {
    const field = key.split(".")[1] as "warden" | "email" | "location";
    return { ...data, contact: { ...DEFAULT_CONTENT.contact, ...(data.contact || {}), [field]: value as string } };
  }
  return { ...data, [key]: value } as ContentData;
}
