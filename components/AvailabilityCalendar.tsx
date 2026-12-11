"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AvailabilityBlock } from "@/types";
import {
  expandBlockedKeys,
  findBlockForDate,
  formatMonthLabel,
  monthMatrix,
  todayKey,
} from "@/lib/availability";

interface AvailabilityCalendarProps {
  blockedRanges?: AvailabilityBlock[];
  note?: string;
  /** Anchor for enquire CTA; defaults to contact form on same page */
  enquireHref?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AvailabilityCalendar({
  blockedRanges = [],
  note,
  enquireHref = "#enquiry-form",
}: AvailabilityCalendarProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState<string | null>(null);

  const blocked = useMemo(() => expandBlockedKeys(blockedRanges), [blockedRanges]);
  const cells = useMemo(() => monthMatrix(year, month), [year, month]);
  const today = todayKey();

  const selectedBlock = selected ? findBlockForDate(selected, blockedRanges) : undefined;
  const selectedIsPast = selected ? selected < today : false;
  const selectedIsBooked = selected ? blocked.has(selected) : false;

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

  return (
    <div className="border border-dove-green/15 bg-white">
      <div className="flex items-center justify-between border-b border-dove-green/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={goPrev}
          className="p-2 text-dove-green hover:bg-dove-surface"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h3 className="font-display text-xl text-dove-green sm:text-2xl">{formatMonthLabel(year, month)}</h3>
        <button
          type="button"
          onClick={goNext}
          className="p-2 text-dove-green hover:bg-dove-surface"
          aria-label="Next month"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-dove-muted">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((key, index) => {
            if (!key) return <div key={`empty-${index}`} className="aspect-square" />;

            const isPast = key < today;
            const isBooked = blocked.has(key);
            const isToday = key === today;
            const isSelected = key === selected;
            const block = isBooked ? findBlockForDate(key, blockedRanges) : undefined;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                title={block?.label || (isBooked ? "Booked" : isPast ? "Past" : "Available to enquire")}
                className={[
                  "aspect-square text-sm font-medium transition",
                  isSelected ? "ring-2 ring-dove-cyan ring-offset-1" : "",
                  isPast && !isBooked ? "text-dove-muted/40" : "",
                  isBooked ? "bg-dove-green text-white" : "",
                  !isPast && !isBooked ? "bg-dove-cyan-soft text-dove-green hover:bg-dove-cyan/40" : "",
                  isToday && !isBooked ? "font-bold underline decoration-dove-green/40" : "",
                ].join(" ")}
              >
                {Number(key.slice(-2))}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs text-dove-muted">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 bg-dove-cyan-soft" /> Open to enquire
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 bg-dove-green" /> Booked / unavailable
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 bg-white ring-1 ring-dove-green/20" /> Past
          </span>
        </div>

        {note ? <p className="mt-5 text-sm leading-7 text-dove-muted">{note}</p> : null}

        {selected ? (
          <div className="mt-5 border-t border-dove-green/10 pt-5">
            {selectedIsPast ? (
              <p className="text-sm text-dove-muted">That date has already passed. Choose a future day.</p>
            ) : selectedIsBooked ? (
              <p className="text-sm text-dove-green">
                <span className="font-semibold">{selected}</span> is marked unavailable
                {selectedBlock?.label ? ` (${selectedBlock.label})` : ""}. Pick another day or enquire about alternatives.
              </p>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-dove-green">
                  <span className="font-semibold">{selected}</span> looks open — send an enquiry to confirm.
                </p>
                <Link
                  href={enquireHref}
                  className="btn-primary self-start sm:self-auto"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("dove-enquiry-date", selected);
                    }
                  }}
                >
                  Enquire about this date
                </Link>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
