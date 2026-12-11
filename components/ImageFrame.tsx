"use client";

import Image from "next/image";

interface ImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  label?: string;
}

export default function ImageFrame({ src, alt, className = "", priority = false, label }: ImageFrameProps) {
  return (
    <div className={`relative overflow-hidden bg-dove-surface ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
      />
      {label ? (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-4 pt-10">
          <span className="text-sm font-medium text-white">{label}</span>
        </div>
      ) : null}
    </div>
  );
}
