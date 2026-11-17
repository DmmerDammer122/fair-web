import Image from "next/image";
import type { City } from "@/lib/api";

/** Full-width landmark photo for a city, with the attribution its licence requires. */
export function CityHero({ city, subtitle, compact = false }: { city: City; subtitle?: string; compact?: boolean }) {
  const height = compact ? "h-48 sm:h-56" : "h-64 sm:h-80";
  return (
    <section className={`relative ${height} w-full overflow-hidden bg-foreground`}>
      {city.heroImage ? (
        <Image
          src={city.heroImage.url}
          alt={city.heroImage.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_35%]"
          unoptimized
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
      <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-6 text-white">
        {city.state !== city.name ? (
          <p className="text-sm font-medium uppercase tracking-widest text-white/80">{city.state}</p>
        ) : null}
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{city.name}</h1>
        {city.nickname ? (
          <p className="mt-1 inline-flex w-fit items-center rounded-full bg-accent px-3 py-0.5 text-sm font-semibold text-accent-ink">
            {city.nickname}
          </p>
        ) : null}
        {subtitle ? <p className="mt-2 text-white/90">{subtitle}</p> : null}
      </div>
      {city.heroImage ? <Credit image={city.heroImage} /> : null}
    </section>
  );
}

function Credit({ image }: { image: NonNullable<City["heroImage"]> }) {
  return (
    <a
      href={image.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="absolute right-2 bottom-1 max-w-[70%] truncate text-[10px] text-white/70 hover:text-white"
    >
      {image.credit}
    </a>
  );
}
