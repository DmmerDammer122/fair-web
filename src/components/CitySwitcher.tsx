"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCurrentCity } from "./currentCity";

type CityOption = { slug: string; name: string };

/** Header dropdown to pick a city manually. Selecting one opens that city's fair listing. */
export function CitySwitcher({ cities }: { cities: CityOption[] }) {
  const router = useRouter();
  const pathname = usePathname();

  const pageCity = useCurrentCity(); // set by pages like a fair's details

  // On a city page (/bengaluru, /delhi?...) the first path segment is the city slug.
  const firstSegment = pathname.split("/")[1] ?? "";
  const fromPath = cities.some((c) => c.slug === firstSegment) ? firstSegment : null;
  const current = fromPath ?? pageCity ?? "";

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">City</span>
      <span aria-hidden>📍</span>
      <select
        aria-label="Choose city"
        value={current}
        onChange={(e) => {
          if (e.target.value) router.push(`/${e.target.value}`);
        }}
        className="cursor-pointer rounded-full border border-line bg-card py-1.5 pr-8 pl-3 font-medium hover:border-accent focus:border-accent focus:outline-none"
      >
        <option value="" disabled>
          Select city
        </option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
