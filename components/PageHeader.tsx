import Image from "next/image";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  image: string;
  eyebrow?: string;
}

export default function PageHeader({ title, subtitle, image, eyebrow }: PageHeaderProps) {
  return (
    <section className="relative min-h-[52vh] overflow-hidden bg-dove-green sm:min-h-[58vh]">
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover hero-ken opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-dove-green via-dove-green/75 to-dove-green/35" />
      <div className="site-container relative flex min-h-[52vh] flex-col justify-end pb-14 pt-24 sm:min-h-[58vh] sm:pb-16">
        {eyebrow ? (
          <p className="reveal text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-dove-cyan">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="reveal reveal-delay-1 mt-3 max-w-3xl font-display text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="reveal reveal-delay-2 mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
            {subtitle}
          </p>
        ) : null}
      </div>
    </section>
  );
}
