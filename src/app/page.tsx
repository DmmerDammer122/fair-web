import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FairCardView } from "@/components/FairCardView";
import { getCities, getHomeFeed } from "@/lib/api";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Find pop-up fairs in your city</h1>
        <p className="mt-3 text-lg text-muted">
          Flea markets, food festivals, craft melas and more. See dates, stall prices and call the organiser
          directly.
        </p>
      </section>

      <Suspense fallback={<FeedSkeleton />}>
        <HomeFeedSections />
      </Suspense>

      <h2 className="mt-12 mb-4 text-sm font-semibold uppercase tracking-widest text-muted">Choose your city</h2>
      <Suspense fallback={<CityGridSkeleton />}>
        <CityGrid />
      </Suspense>
    </div>
  );
}

/** "Happening now" (only shown when something is live) and "Upcoming" fairs across all cities. */
async function HomeFeedSections() {
  const feed = await getHomeFeed(6);
  return (
    <>
      {feed.happeningNow.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
            </span>
            Happening now
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {feed.happeningNow.map((fair) => (
              <FairCardView key={fair.id} fair={fair} showCity />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">Upcoming fairs</h2>
        {feed.upcoming.length === 0 ? (
          <p className="text-muted">No upcoming fairs listed yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {feed.upcoming.map((fair) => (
              <FairCardView key={fair.id} fair={fair} showCity />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function FeedSkeleton() {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl bg-line" />
      ))}
    </div>
  );
}

async function CityGrid() {
  const cities = await getCities();
  if (cities.length === 0) return <p className="text-muted">No cities are live yet.</p>;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cities.map((city) => (
        <Link
          key={city.slug}
          href={`/${city.slug}`}
          className="group relative block h-64 overflow-hidden rounded-2xl bg-foreground shadow-sm"
        >
          {city.heroImage ? (
            <Image
              src={city.heroImage.url}
              alt={city.heroImage.alt}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 p-5 text-white">
            {city.state !== city.name ? (
              <p className="text-xs uppercase tracking-widest text-white/80">{city.state}</p>
            ) : null}
            <p className="text-2xl font-bold">{city.name}</p>
            {city.nickname ? (
              <p
                className="mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: city.theme?.accent ?? "var(--accent)" }}
              >
                {city.nickname}
              </p>
            ) : null}
            <p className="mt-2 text-sm text-white/90">
              {city.upcomingFairCount
                ? `${city.upcomingFairCount} upcoming ${city.upcomingFairCount === 1 ? "fair" : "fairs"} →`
                : "No fairs listed yet →"}
            </p>
          </div>
          {city.heroImage ? (
            <span className="absolute right-2 top-2 rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-white/80">
              {city.heroImage.credit}
            </span>
          ) : null}
        </Link>
      ))}
    </div>
  );
}

function CityGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div className="h-64 animate-pulse rounded-2xl bg-line" />
    </div>
  );
}
