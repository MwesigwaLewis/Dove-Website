import Image from "next/image";

interface BrandLogoProps {
  compact?: boolean;
  onDark?: boolean;
}

export default function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Image
      src="/Logo/dove-lawns-logo.png"
      alt="Dove Lawns & Accommodation Ltd."
      width={868}
      height={368}
      priority
      className={compact ? "h-14 w-auto object-contain" : "h-16 w-auto object-contain"}
    />
  );
}
