import "server-only";
import { notFound } from "next/navigation";

// Types mirror the Spring Boot DTOs in com.fairapp.listing.ListingDtos. Money is in paise.

export type LocationType = "EXACT_VENUE" | "AREA_ONLY";

export type HeroImage = { url: string; alt: string; credit: string; sourceUrl: string };
export type CityTheme = { background: string; accent: string; accentSoft: string };
export type City = {
  slug: string;
  name: string;
  state: string;
  nickname: string | null; // e.g. "The Pink City"
  heroImage: HeroImage | null;
  theme: CityTheme | null;
  upcomingFairCount: number | null; // only set in the city list (getCities)
};
export type Area = { slug: string; name: string };
export type Category = { slug: string; name: string };

/**
 * What to show for a fair right now. Computed by the API on every request, so it is never stale:
 * manual POSTPONED / CANCELLED / CLOSED, otherwise UPCOMING / HAPPENING_NOW / ENDED from the dates.
 */
export type FairPhase = "UPCOMING" | "HAPPENING_NOW" | "ENDED" | "POSTPONED" | "CANCELLED" | "CLOSED";
export type FairStatus = "DRAFT" | "PUBLISHED" | "POSTPONED" | "CANCELLED" | "CLOSED";

export type VenueType =
  | "MALL"
  | "TECH_PARK"
  | "APARTMENT"
  | "BANQUET_HALL"
  | "OPEN_GROUND"
  | "COMMUNITY_HALL"
  | "HOTEL"
  | "EXHIBITION_CENTRE"
  | "PARK"
  | "SCHOOL_COLLEGE"
  | "OTHER";
export type FairSetting = "INDOOR" | "OUTDOOR" | "BOTH";

/** "Indoor / Outdoor" filter on the city page; the API accepts the same slugs. */
export const SETTINGS = [
  { slug: "indoor", name: "Indoor" },
  { slug: "outdoor", name: "Outdoor" },
] as const;

export type FairCard = {
  id: number;
  title: string;
  city: { slug: string; name: string };
  category: Category;
  area: Area;
  locationType: LocationType;
  entryFeePaise: number;
  venueType: VenueType | null;
  setting: FairSetting | null;
  phase: FairPhase;
  statusNote: string | null;
  nextStartsAt: string; // "2026-11-20T16:00:00", local India time
  happeningUntil: string | null; // set only while HAPPENING_NOW
  stallsAvailable: number;
  coverThumbnailUrl: string | null;
};

export type HomeFeed = { happeningNow: FairCard[]; upcoming: FairCard[] };

export type Venue = {
  name: string;
  addressLine: string;
  landmark: string | null;
  pincode: string;
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
};

/** Up to 30 words from the organiser or a stall owner, with who wrote it. */
export type OwnerNote = { text: string; author: string; updatedAt: string };

export type DateSlot = {
  eventDate: string;
  startTime: string;
  durationMinutes: number;
  endsAt: string;
  phase: "UPCOMING" | "HAPPENING_NOW" | "ENDED";
};

export type Stall = {
  name: string;
  size: string | null;
  pricePaise: number;
  totalStalls: number;
  stallsAvailable: number;
  includes: string | null;
};

export type Contact = {
  name: string;
  role: "ORGANIZER" | "SETUP_COORDINATOR" | "ON_SITE_MANAGER";
  phone: string;
  callUrl: string;
  whatsappUrl: string | null;
  primary: boolean;
};

export type FairImage = { type: "COVER" | "GALLERY" | "VENUE"; url: string; thumbnailUrl: string | null };

export type FairDetails = {
  id: number;
  title: string;
  description: string | null;
  category: Category;
  city: City;
  area: Area;
  locationType: LocationType;
  venue: Venue | null;
  entryFeePaise: number;
  venueType: VenueType | null;
  setting: FairSetting | null;
  status: FairStatus;
  phase: FairPhase;
  statusNote: string | null;
  statusUpdatedAt: string; // ISO timestamp with offset
  lastUpdatedAt: string; // when any detail last changed
  ownerNote: OwnerNote | null; // short message from the organiser or a stall owner
  dates: DateSlot[];
  stalls: Stall[];
  contacts: Contact[];
  images: FairImage[];
};

const BASE = process.env.API_BASE_URL ?? "http://localhost:8080";

/** GET from the API. A 404 from the API becomes this site's 404 page. */
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: "application/json" } });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export const getCities = () => get<City[]>("/api/cities");
export const getCity = (city: string) => get<City>(`/api/cities/${encodeURIComponent(city)}`);
export const getAreas = (city: string) => get<Area[]>(`/api/cities/${encodeURIComponent(city)}/areas`);
export const getCategories = () => get<Category[]>("/api/fair-categories");
export const getHomeFeed = (limit = 6) => get<HomeFeed>(`/api/home?limit=${limit}`);
export const getFair = (id: string) =>
  /^\d+$/.test(id) ? get<FairDetails>(`/api/fairs/${id}`) : notFound();

/** "When" filter on the city page; the API accepts the same slugs. */
export const DATE_WINDOWS = [
  { slug: "today", name: "Today" },
  { slug: "weekend", name: "This weekend" },
  { slug: "week", name: "Next 7 days" },
  { slug: "month", name: "This month" },
] as const;

export function getFairs(
  city: string,
  filters: { category?: string; area?: string; when?: string; setting?: string },
) {
  const qs = new URLSearchParams();
  if (filters.category) qs.set("category", filters.category);
  if (filters.area) qs.set("area", filters.area);
  if (filters.when) qs.set("when", filters.when);
  if (filters.setting) qs.set("setting", filters.setting);
  const query = qs.size ? `?${qs}` : "";
  return get<FairCard[]>(`/api/cities/${encodeURIComponent(city)}/fairs${query}`);
}
