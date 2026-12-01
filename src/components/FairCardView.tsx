import Link from "next/link";
import type { FairCard } from "@/lib/api";
import { emojiFor, formatDateTime, formatRupees, formatTime, placeTags } from "@/lib/format";
import { PhaseBadge } from "./PhaseBadge";

/** A fair on a listing. showCity adds the city name (used on the all-cities home page). */
export function FairCardView({ fair, showCity = false }: { fair: FairCard; showCity?: boolean }) {
  const lowStalls = fair.stallsAvailable > 0 && fair.stallsAvailable <= 3;
  const inactive = fair.phase === "POSTPONED" || fair.phase === "CANCELLED" || fair.phase === "CLOSED";

  return (
    <Link
      href={`/fairs/${fair.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        fair.phase === "HAPPENING_NOW" ? "border-emerald-500 ring-1 ring-emerald-500" : "border-line"
      }`}
    >
      <div
        className={`relative flex h-36 items-center justify-center bg-gradient-to-br from-accent-soft to-background ${
          inactive ? "grayscale" : ""
        }`}
      >
        {fair.coverThumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- organiser images can come from any host
          <img src={fair.coverThumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="text-5xl" aria-hidden>
            {emojiFor(fair.category.slug)}
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium">
          {fair.category.name}
        </span>
        {fair.phase !== "UPCOMING" ? <PhaseBadge phase={fair.phase} className="absolute right-3 top-3" /> : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {fair.phase === "HAPPENING_NOW" && fair.happeningUntil ? (
          <p className="text-sm font-semibold text-emerald-700">
            On now · until {formatTime(fair.happeningUntil.split("T")[1])}
          </p>
        ) : (
          <p className={`text-sm font-medium ${inactive ? "text-muted line-through" : "text-accent"}`}>
            {formatDateTime(fair.nextStartsAt)}
          </p>
        )}
        <h3 className="text-lg font-semibold leading-snug group-hover:underline">{fair.title}</h3>
        <p className="text-sm text-muted">
          📍 {fair.area.name}
          {showCity ? `, ${fair.city.name}` : ""}
          {fair.locationType === "AREA_ONLY" ? " · exact venue on request" : ""}
        </p>
        {placeTags(fair.venueType, fair.setting).length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {placeTags(fair.venueType, fair.setting).map((tag) => (
              <span key={tag} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        {fair.statusNote && inactive ? <p className="text-sm text-muted italic">“{fair.statusNote}”</p> : null}
        <div className="mt-auto flex items-center justify-between pt-3 text-sm">
          <span className="text-muted">Entry: {formatRupees(fair.entryFeePaise)}</span>
          {inactive ? null : (
            <span className={lowStalls ? "font-medium text-accent" : fair.stallsAvailable === 0 ? "text-muted" : ""}>
              {fair.stallsAvailable === 0 ? "Stalls full" : `${fair.stallsAvailable} stalls left`}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
