"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import type { AvailabilityBlock, ContentData } from "@/types";
import { DEFAULT_CONTENT } from "@/lib/constants";
import {
  createBlockId,
  expandBlockedKeys,
  formatMonthLabel,
  monthMatrix,
  todayKey,
} from "@/lib/availability";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const EMPTY_BLOCKS: AvailabilityBlock[] = [];

export default function AvailabilityAdminPage() {
  const [content, setContent] = useState<ContentData>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ start: "", end: "", label: "" });
  const [rangeAnchor, setRangeAnchor] = useState<string | null>(null);

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then((data: ContentData) => {
        setContent({
          ...DEFAULT_CONTENT,
          ...data,
          availability: {
            ...DEFAULT_CONTENT.availability,
            ...(data.availability || {}),
            blockedRanges: data.availability?.blockedRanges ?? [],
          },
        });
      })
      .catch(() => toast.error("Could not load availability"))
      .finally(() => setLoading(false));
  }, []);

  const blocks = content.availability?.blockedRanges ?? EMPTY_BLOCKS;
  const blocked = useMemo(() => expandBlockedKeys(blocks), [blocks]);
  const cells = useMemo(() => monthMatrix(year, month), [year, month]);
  const today = todayKey();

  const setAvailability = (patch: Partial<NonNullable<ContentData["availability"]>>) => {
    setContent((current) => ({
      ...current,
      availability: {
        ...DEFAULT_CONTENT.availability,
        ...(current.availability || {}),
        ...patch,
      },
    }));
  };

  const addBlock = (start: string, end: string, label?: string) => {
    if (!start || !end) {
      toast.error("Choose a start and end date");
      return;
    }
    const ordered = start <= end ? { start, end } : { start: end, end: start };
    const next: AvailabilityBlock = {
      id: createBlockId(),
      start: ordered.start,
      end: ordered.end,
      label: label?.trim() || undefined,
    };
    setAvailability({ blockedRanges: [...blocks, next] });
    setDraft({ start: "", end: "", label: "" });
    setRangeAnchor(null);
  };

  const removeBlock = (id: string) => {
    setAvailability({ blockedRanges: blocks.filter((b) => b.id !== id) });
  };

  const onDayClick = (key: string) => {
    if (!rangeAnchor) {
      setRangeAnchor(key);
      setDraft((d) => ({ ...d, start: key, end: key }));
      return;
    }
    const start = rangeAnchor <= key ? rangeAnchor : key;
    const end = rangeAnchor <= key ? key : rangeAnchor;
    addBlock(start, end, draft.label);
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!r.ok) throw new Error();
      toast.success("Availability saved");
    } catch {
      toast.error("Could not save availability");
    } finally {
      setSaving(false);
    }
  };

  const goPrev = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };

  const goNext = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-dove-green" />
      </div>
    );
  }

  const visible = content.showAvailabilityCalendar === true;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-[#d8e4de] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Availability</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-dove-green">Booking calendar</h1>
          <p className="mt-2 max-w-2xl text-sm text-dove-green/55">
            Mark booked dates, then turn the calendar on so visitors can see what’s open on the Contact page.
          </p>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-dove-green px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save
        </button>
      </div>

      <div className="border border-[#d8e4de] bg-white p-5 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 h-5 w-5 text-dove-green" />
          <div>
            <p className="text-sm font-bold text-dove-green">Show calendar on the website</p>
            <p className="mt-1 text-xs text-dove-green/50">
              When on, the calendar appears on the Contact page. When off, visitors won’t see it.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          onClick={() => setContent((c) => ({ ...c, showAvailabilityCalendar: !visible }))}
          className={`relative h-6 w-11 shrink-0 ${visible ? "bg-dove-green" : "bg-[#cbd7d1]"}`}
        >
          <span className={`absolute top-1 h-4 w-4 bg-white transition-transform ${visible ? "left-6" : "left-1"}`} />
        </button>
      </div>

      <div className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="border border-[#d8e4de] bg-white">
          <div className="flex items-center justify-between border-b border-[#e3ebe7] px-5 py-4">
            <div>
              <p className="font-bold text-dove-green">Mark booked dates</p>
              <p className="mt-1 text-xs text-dove-green/45">
                Click a start day, then an end day. Or enter dates below.
                {rangeAnchor ? ` Selecting range from ${rangeAnchor}…` : ""}
              </p>
            </div>
            <div className="flex gap-1">
              <button type="button" onClick={goPrev} className="p-2 text-dove-green hover:bg-dove-surface" aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={goNext} className="p-2 text-dove-green hover:bg-dove-surface" aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-5">
            <p className="mb-4 text-center font-display text-xl text-dove-green">{formatMonthLabel(year, month)}</p>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-dove-green/40">
              {WEEKDAYS.map((d, i) => (
                <div key={`${d}-${i}`} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((key, index) => {
                if (!key) return <div key={`e-${index}`} className="aspect-square" />;
                const isBooked = blocked.has(key);
                const isPast = key < today;
                const isAnchor = key === rangeAnchor;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onDayClick(key)}
                    className={[
                      "aspect-square text-xs font-semibold transition",
                      isBooked ? "bg-dove-green text-white" : "bg-dove-surface text-dove-green hover:bg-dove-cyan-soft",
                      isPast && !isBooked ? "opacity-40" : "",
                      isAnchor ? "ring-2 ring-dove-cyan" : "",
                    ].join(" ")}
                  >
                    {Number(key.slice(-2))}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3 border-t border-[#e3ebe7] pt-5 sm:grid-cols-3">
              <label className="block text-xs font-bold text-dove-green/55">
                Start
                <input
                  type="date"
                  className="editor-input mt-2"
                  value={draft.start}
                  onChange={(e) => setDraft((d) => ({ ...d, start: e.target.value }))}
                />
              </label>
              <label className="block text-xs font-bold text-dove-green/55">
                End
                <input
                  type="date"
                  className="editor-input mt-2"
                  value={draft.end}
                  onChange={(e) => setDraft((d) => ({ ...d, end: e.target.value }))}
                />
              </label>
              <label className="block text-xs font-bold text-dove-green/55">
                Label (optional)
                <input
                  type="text"
                  className="editor-input mt-2"
                  placeholder="Wedding reception, private booking…"
                  value={draft.label}
                  onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => addBlock(draft.start, draft.end || draft.start, draft.label)}
              className="mt-4 inline-flex items-center gap-2 border border-dove-green px-4 py-2.5 text-xs font-bold text-dove-green hover:bg-dove-surface"
            >
              <Plus className="h-4 w-4" /> Add booked period
            </button>
          </div>
        </section>

        <div className="space-y-7">
          <section className="border border-[#d8e4de] bg-white">
            <div className="border-b border-[#e3ebe7] px-5 py-4">
              <p className="font-bold text-dove-green">Visitor note</p>
              <p className="mt-1 text-xs text-dove-green/45">Shown under the public calendar.</p>
            </div>
            <div className="p-5">
              <textarea
                rows={4}
                className="editor-input"
                value={content.availability?.note || ""}
                onChange={(e) => setAvailability({ note: e.target.value })}
                placeholder="Optional guidance for visitors…"
              />
            </div>
          </section>

          <section className="border border-[#d8e4de] bg-white">
            <div className="border-b border-[#e3ebe7] px-5 py-4">
              <p className="font-bold text-dove-green">Booked periods ({blocks.length})</p>
            </div>
            <div className="divide-y divide-[#e3ebe7]">
              {blocks.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <CalendarDays className="mx-auto h-8 w-8 text-dove-green/25" />
                  <p className="mt-3 text-sm text-dove-green/50">No booked dates yet.</p>
                </div>
              ) : (
                blocks
                  .slice()
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map((block) => (
                    <div key={block.id} className="flex items-start justify-between gap-3 px-5 py-4">
                      <div>
                        <p className="text-sm font-bold text-dove-green">
                          {block.start === block.end ? block.start : `${block.start} → ${block.end}`}
                        </p>
                        {block.label ? <p className="mt-1 text-xs text-dove-green/50">{block.label}</p> : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        className="p-2 text-red-500 hover:bg-red-50"
                        aria-label="Remove booked period"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
