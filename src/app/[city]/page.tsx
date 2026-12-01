import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CityHero } from "@/components/CityHero";
import { CityTheme } from "@/components/CityTheme";
import { FairCardView } from "@/components/FairCardView";
import { DATE_WINDOWS, getAreas, getCategories, getCity, getFairs, SETTINGS } from "@/lib/api";

export async function generateMetadata({ params }: PageProps<"/[city]">): Promise<Metadata> {
  const { city } = await params;
  const c = await getCity(city);
  return {
    title: `Fairs in ${c.name}`,
    description: `Upcoming flea markets, food festivals and melas in ${c.name}${c.nickname ? `, ${c.nickname}` : ""}.`,
  };
}

export default function CityPage({ params, searchParams }: PageProps<"/[city]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse bg-line sm:h-80" />}>
      <CityContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

type Filters = { when?: string; setting?: string; category?: string; area?: string };

async function CityContent({ params, searchParams }: Pick<PageProps<"/[city]">, "params" | "searchParams">) {
  const { city: citySlug } = await params;
  const sp = await searchParams;
  const when = typeof sp.when === "string" ? sp.when : undefined;
  const setting = typeof sp.setting === "string" ? sp.setting : undefined;
  const filters: Filters = {
    // Ignore unknown values (e.g. an old or mistyped link) instead of failing the page.
    when: DATE_WINDOWS.some((w) => w.slug === when) ? when : undefined,
    setting: SETTINGS.some((s) => s.slug === setting) ? setting : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    area: typeof sp.area === "string" ? sp.area : undefined,
  };

  const [city, areas, categories] = await Promise.all([getCity(citySlug), getAreas(citySlug), getCategories()]);

  return (
    <CityTheme city={city}>
      <CityHero city={city} subtitle="Upcoming pop-up fairs, markets and melas" />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <FilterRow label="When" options={DATE_WINDOWS} param="when" citySlug={citySlug} filters={filters} />
        <FilterRow
          label="Type"
          options={categories}
          param="category"
          citySlug={citySlug}
          filters={filters}
        />
        <FilterRow label="Area" options={areas} param="area" citySlug={citySlug} filters={filters} />
        <FilterRow label="Place" options={SETTINGS} param="setting" citySlug={citySlug} filters={filters} />

        <Suspense key={JSON.stringify(filters)} fallback={<FairGridSkeleton />}>
          <FairGrid citySlug={citySlug} filters={filters} />
        </Suspense>
      </div>
    </CityTheme>
  );
}

async function FairGrid({ citySlug, filters }: { citySlug: string; filters: Filters }) {
  const fairs = await getFairs(citySlug, filters);
  const dateWindow = DATE_WINDOWS.find((w) => w.slug === filters.when);
  if (fairs.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">
        {dateWindow ? `No fairs ${dateWindow.name.toLowerCase()} match these filters.` : "No upcoming fairs match these filters yet."}
        {dateWindow ? (
          <Link href={`/${citySlug}`} className="mt-3 block text-sm font-medium text-accent hover:underline">
            See all upcoming fairs →
          </Link>
        ) : null}
      </div>
    );
  }
  return (
    <>
      <p className="mt-6 mb-3 text-sm text-muted">
        {fairs.length} {fairs.length === 1 ? "fair" : "fairs"}
        {dateWindow ? ` ${dateWindow.name.toLowerCase()}` : " coming up"}
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {fairs.map((fair) => (
          <FairCardView key={fair.id} fair={fair} />
        ))}
      </div>
    </>
  );
}

/** A row of filter chips. Each chip is a plain link, so filtering works without client-side JavaScript. */
function FilterRow({
  label,
  options,
  param,
  citySlug,
  filters,
}: {
  label: string;
  options: readonly { slug: string; name: string }[];
  param: keyof Filters;
  citySlug: string;
  filters: Filters;
}) {
  const hrefWith = (value?: string) => {
    const next = new URLSearchParams();
    const merged = { ...filters, [param]: value };
    if (merged.when) next.set("when", merged.when);
    if (merged.setting) next.set("setting", merged.setting);
    if (merged.category) next.set("category", merged.category);
    if (merged.area) next.set("area", merged.area);
    return next.size ? `/${citySlug}?${next}` : `/${citySlug}`;
  };
  const active = filters[param];
  const chip = (selected: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${
      selected ? "border-accent bg-accent text-accent-ink" : "border-line bg-card hover:border-accent"
    }`;

  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="w-12 shrink-0 text-xs font-semibold uppercase tracking-widest text-muted">{label}</span>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link href={hrefWith(undefined)} className={chip(!active)} scroll={false}>
          All
        </Link>
        {options.map((o) => (
          <Link key={o.slug} href={hrefWith(o.slug)} className={chip(active === o.slug)} scroll={false}>
            {o.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

function FairGridSkeleton() {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl bg-line" />
      ))}
    </div>
  );
}
