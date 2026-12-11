"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function AnnouncementBar({ text }: { text: string }) {
  const [isVisible, setIsVisible] = useState(true);
  if (!text || !isVisible) return null;

  return (
    <div className="relative border-b border-dove-green/10 bg-dove-cyan-soft text-dove-green">
      <div className="site-container py-2.5 pr-12 text-center text-xs font-medium tracking-wide sm:pr-12 sm:text-sm">
        {text}
      </div>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-dove-green/70 transition hover:text-dove-green sm:right-6"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
