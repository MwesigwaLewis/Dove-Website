"use client";

import Image from "next/image";

interface ImagePlaceholderProps {
  src: string;
  alt: string;
  label?: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export default function ImagePlaceholder({
  src,
  alt,
  label,
  className = "",
  fill = false,
  width,
  height,
}: ImagePlaceholderProps) {
  return (
    <div className={`relative group overflow-hidden rounded-xl ${className}`}>
      {fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={width || 800}
          height={height || 600}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
      )}
      {label && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs py-1.5 px-3 text-center backdrop-blur-sm">
          {label}
        </div>
      )}
    </div>
  );
}
