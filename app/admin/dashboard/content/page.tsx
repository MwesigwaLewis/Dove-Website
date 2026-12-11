"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { ContentData } from "@/types";
import { DEFAULT_CONTENT } from "@/lib/constants";

const sections: Array<{ title: string; note: string; fields: Array<{ key: keyof ContentData; label: string; type: "text" | "textarea" | "list" }> }> = [
  { title: "Homepage", note: "The opening message and introduction visitors see first.", fields: [
    { key: "heroTitle", label: "Hero headline", type: "text" },
    { key: "heroSubtitle", label: "Hero supporting text", type: "textarea" },
    { key: "introText", label: "Homepage introduction", type: "textarea" },
  ]},
  { title: "About", note: "Your story and the values presented on the About page.", fields: [
    { key: "aboutText", label: "About story", type: "textarea" },
    { key: "coreValues", label: "Brand values", type: "list" },
  ]},
  { title: "Lawns & Events", note: "What the lawns are for and the facilities visitors can expect.", fields: [
    { key: "lawnsIntro", label: "Lawns introduction", type: "textarea" },
    { key: "lawnUses", label: "Events accommodated", type: "list" },
    { key: "lawnAmenities", label: "Lawn facilities", type: "list" },
  ]},
  { title: "Accommodation", note: "How the self-contained rooms are described.", fields: [
    { key: "accommodationText", label: "Accommodation introduction", type: "textarea" },
    { key: "accommodationAmenities", label: "Room amenities", type: "list" },
  ]},
  { title: "Site-wide", note: "The short announcement shown across the website.", fields: [
    { key: "announcements", label: "Announcement bar", type: "textarea" },
  ]},
];

function mergeContent(data: Partial<ContentData>): ContentData {
  return { ...DEFAULT_CONTENT, ...data, contact: { ...DEFAULT_CONTENT.contact, ...(data.contact || {}) } };
}

export default function ContentPage() {
  const [content, setContent] = useState<ContentData>(DEFAULT_CONTENT);
  const [original, setOriginal] = useState<ContentData>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch("/api/content")
      .then(async (r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => { const merged = mergeContent(data); setContent(merged); setOriginal(merged); })
      .catch(() => toast.error("Could not load content"))
      .finally(() => setLoading(false));
  }, []);

  const update = (key: keyof ContentData, value: string | string[]) => {
    setContent((current) => ({ ...current, [key]: value }));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(content) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Could not save content");
      setOriginal(content);
      setDirty(false);
      toast.success("Content saved and site cache refreshed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save content");
    } finally { setSaving(false); }
  };

  const reset = () => { setContent(original); setDirty(false); };

  if (loading) return <div className="flex h-72 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-dove-green" /></div>;

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 border-b border-[#d8e4de] pb-6 md:flex-row md:items-end">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Content</p><h1 className="mt-2 font-display text-3xl font-extrabold text-dove-green">Website wording</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-dove-green/55">This is the normal editor. Change text here without entering Site View; use Site View only when you want to edit while looking at the website itself.</p></div>
      <div className="flex gap-2"><button onClick={reset} disabled={!dirty || saving} className="inline-flex items-center gap-2 border border-dove-green/15 bg-white px-4 py-2.5 text-xs font-bold text-dove-green disabled:opacity-40"><RotateCcw className="h-4 w-4" /> Discard</button><button onClick={save} disabled={saving || !dirty} className="inline-flex items-center gap-2 bg-dove-green px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {saving ? "Saving…" : "Save changes"}</button></div>
    </div>

    <div className="space-y-5">
      {sections.map((section) => <section key={section.title} className="border border-[#d8e4de] bg-white">
        <div className="border-b border-[#e3ebe7] px-5 py-4"><p className="font-bold text-dove-green">{section.title}</p><p className="mt-1 text-xs text-dove-green/45">{section.note}</p></div>
        <div className="grid gap-6 p-5 lg:grid-cols-2">
          {section.fields.map((field) => {
            const value = content[field.key];
            if (field.type === "list") {
              const list = Array.isArray(value) ? value : [];
              return <label key={String(field.key)} className="block lg:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-dove-green/55">{field.label}</span><textarea rows={Math.max(5, Math.min(10, list.length + 2))} className="editor-input" value={list.join("\n")} onChange={(e) => update(field.key, e.target.value.split("\n").map((line) => line.trim()).filter(Boolean))} /><span className="mt-2 block text-[11px] text-dove-green/40">One item per line.</span></label>;
            }
            return <label key={String(field.key)} className={field.type === "textarea" ? "block lg:col-span-2" : "block"}><span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-dove-green/55">{field.label}</span>{field.type === "textarea" ? <textarea rows={5} className="editor-input" value={String(value || "")} onChange={(e) => update(field.key, e.target.value)} /> : <input className="editor-input" value={String(value || "")} onChange={(e) => update(field.key, e.target.value)} />}</label>;
          })}
        </div>
      </section>)}
    </div>
  </div>;
}
