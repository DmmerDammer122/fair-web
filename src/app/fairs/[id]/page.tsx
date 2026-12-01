import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CityHero } from "@/components/CityHero";
import { CityTheme } from "@/components/CityTheme";
import { CurrentCity } from "@/components/currentCity";
import { PhaseBadge } from "@/components/PhaseBadge";
import { getFair, type Contact, type FairDetails, type FairPhase, type OwnerNote } from "@/lib/api";
import { emojiFor, formatDay, formatDuration, formatRupees, formatTime, placeTags } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/fairs/[id]">): Promise<Metadata> {
  const { id } = await params;
  const fair = await getFair(id);
  return {
    title: `${fair.title}, ${fair.area.name}`,
    description: fair.description ?? `${fair.category.name} in ${fair.area.name}, ${fair.city.name}`,
  };
}

export default function FairPage({ params }: PageProps<"/fairs/[id]">) {
  return (
    <Suspense fallback={<div className="h-56 animate-pulse bg-line" />}>
      {params.then(({ id }) => (
        <FairContent id={id} />
      ))}
    </Suspense>
  );
}

const roleLabel: Record<Contact["role"], string> = {
  ORGANIZER: "Organiser",
  SETUP_COORDINATOR: "Setup coordinator",
  ON_SITE_MANAGER: "On-site manager",
};

async function FairContent({ id }: { id: string }) {
  const fair = await getFair(id);

  return (
    <CityTheme city={fair.city}>
      <CurrentCity slug={fair.city.slug} />
      <CityHero city={fair.city} compact subtitle={`${fair.area.name} · ${fair.category.name}`} />

      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href={`/${fair.city.slug}`} className="text-sm text-muted hover:text-foreground">
          ← All fairs in {fair.city.name}
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* Main column */}
          <div className="space-y-8">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-medium">
                  <span aria-hidden>{emojiFor(fair.category.slug)}</span> {fair.category.name}
                </span>
                {fair.phase !== "UPCOMING" ? <PhaseBadge phase={fair.phase} /> : null}
                {placeTags(fair.venueType, fair.setting).map((tag) => (
                  <span key={tag} className="rounded-full border border-line px-3 py-1 text-sm">
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{fair.title}</h1>
              <StatusBanner fair={fair} />
              {fair.description ? <p className="mt-3 text-lg text-muted">{fair.description}</p> : null}
              {fair.ownerNote ? <OwnerNoteCard note={fair.ownerNote} /> : null}
              <p className="mt-3 text-sm">
                Entry: <strong>{formatRupees(fair.entryFeePaise)}</strong>
              </p>
            </header>

            <Section title="When">
              <ul className="divide-y divide-line">
                {fair.dates.map((d) => (
                  <li
                    key={`${d.eventDate}-${d.startTime}`}
                    className={`flex flex-wrap items-center justify-between gap-2 py-3 ${
                      d.phase === "ENDED" ? "text-muted" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span className={d.phase === "ENDED" ? "line-through" : ""}>{formatDay(d.eventDate)}</span>
                      {d.phase !== "UPCOMING" ? <PhaseBadge phase={d.phase} /> : null}
                    </span>
                    <span className={d.phase === "ENDED" ? "" : "text-muted"}>
                      {d.phase === "HAPPENING_NOW"
                        ? `on now · until ${formatTime(d.endsAt.split("T")[1])}`
                        : `from ${formatTime(d.startTime)} · ${formatDuration(d.durationMinutes)}`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">
                Listing last updated {formatUpdated(fair.lastUpdatedAt)}. Details may change, so confirm with the
                organiser before you go.
              </p>
            </Section>

            <Section title="Stalls">
              {fair.stalls.length === 0 ? (
                <p className="text-muted">Stall details not added yet. Contact the organiser.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {fair.stalls.map((s) => (
                    <div key={s.name} className="rounded-xl border border-line p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold">{s.name}</p>
                        <p className="font-semibold text-accent">{formatRupees(s.pricePaise)}</p>
                      </div>
                      {s.size ? <p className="text-sm text-muted">{s.size}</p> : null}
                      {s.includes ? <p className="mt-2 text-sm">Includes: {s.includes}</p> : null}
                      <p className="mt-3 text-sm">
                        {s.stallsAvailable === 0 ? (
                          <span className="text-muted">Full</span>
                        ) : (
                          <>
                            <strong>{s.stallsAvailable}</strong> of {s.totalStalls} available
                          </>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {fair.images.length > 0 ? (
              <Section title="Photos">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {fair.images.map((img) => (
                    // eslint-disable-next-line @next/next/no-img-element -- organiser images can come from any host
                    <img
                      key={img.url}
                      src={img.thumbnailUrl ?? img.url}
                      alt=""
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              </Section>
            ) : null}
          </div>

          {/* Sidebar: where + contact */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <Location fair={fair} />
            <Contacts contacts={fair.contacts} fair={fair} />
          </aside>
        </div>
      </div>
    </CityTheme>
  );
}

function Location({ fair }: { fair: FairDetails }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Where</h2>
      {fair.venue ? (
        <>
          <p className="mt-2 font-semibold">{fair.venue.name}</p>
          <p className="text-sm">{fair.venue.addressLine}</p>
          <p className="text-sm">
            {fair.area.name}, {fair.city.name} {fair.venue.pincode}
          </p>
          {fair.venue.landmark ? <p className="mt-1 text-sm text-muted">Landmark: {fair.venue.landmark}</p> : null}
          <a
            href={fair.venue.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium hover:border-accent"
          >
            🗺️ Open in Google Maps
          </a>
        </>
      ) : (
        <>
          <p className="mt-2 font-semibold">
            {fair.area.name}, {fair.city.name}
          </p>
          <p className="mt-1 text-sm text-muted">
            The organiser shares the exact venue directly. Call or WhatsApp them below.
          </p>
        </>
      )}
    </div>
  );
}

/**
 * WhatsApp link with a ready-to-send message, so the organiser knows which fair (and date) it is about.
 * Mentions the next date that hasn't ended, if any.
 */
function whatsappWithMessage(c: Contact, fair: FairDetails) {
  if (!c.whatsappUrl) return null;
  const firstName = c.name.trim().split(/\s+/)[0];
  const next = fair.dates.find((d) => d.phase !== "ENDED");
  const message =
    `Hi ${firstName}, I found "${fair.title}" (${fair.area.name}, ${fair.city.name}` +
    `${next ? `, ${formatDay(next.eventDate)}` : ""}) on Pop-up Fairs. ` +
    "I'd like to know more about it and stall availability.";
  return `${c.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

function Contacts({ contacts, fair }: { contacts: Contact[]; fair: FairDetails }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Contact for a stall</h2>
      {contacts.length === 0 ? <p className="mt-2 text-sm text-muted">No contact added yet.</p> : null}
      <ul className="mt-3 space-y-4">
        {contacts.map((c) => (
          <li key={c.phone + c.name}>
            <p className="font-semibold">{c.name}</p>
            <p className="text-sm text-muted">
              {roleLabel[c.role]} · {c.phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2")}
            </p>
            <div className="mt-2 flex gap-2">
              <a
                href={c.callUrl}
                className="flex-1 rounded-xl bg-accent px-3 py-2 text-center text-sm font-medium text-accent-ink hover:opacity-90"
              >
                📞 Call
              </a>
              {c.whatsappUrl ? (
                <a
                  href={whatsappWithMessage(c, fair) ?? c.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-xl bg-whatsapp px-3 py-2 text-center text-sm font-medium text-white hover:opacity-90"
                >
                  💬 WhatsApp
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The organiser's (or a stall owner's) short personal message, styled as a quote. */
function OwnerNoteCard({ note }: { note: OwnerNote }) {
  return (
    <figure className="mt-5 rounded-2xl border-l-4 border-accent bg-accent-soft/70 px-5 py-4">
      <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-accent">In their own words</p>
      <blockquote className="text-lg leading-relaxed">“{note.text}”</blockquote>
      <figcaption className="mt-2 text-sm text-muted">— {note.author}</figcaption>
    </figure>
  );
}

const bannerStyle: Partial<Record<FairPhase, { title: string; className: string }>> = {
  HAPPENING_NOW: { title: "This fair is on right now", className: "border-emerald-300 bg-emerald-50 text-emerald-900" },
  ENDED: { title: "This fair has ended", className: "border-zinc-300 bg-zinc-100 text-zinc-800" },
  POSTPONED: { title: "This fair has been postponed", className: "border-amber-300 bg-amber-50 text-amber-900" },
  CANCELLED: { title: "This fair has been cancelled", className: "border-red-300 bg-red-50 text-red-900" },
  CLOSED: { title: "This fair is closed", className: "border-zinc-300 bg-zinc-100 text-zinc-800" },
};

/** Explains the fair's current state (with the organiser's note) whenever it isn't a normal upcoming fair. */
function StatusBanner({ fair }: { fair: FairDetails }) {
  const style = bannerStyle[fair.phase];
  if (!style) return null;
  const current = fair.dates.find((d) => d.phase === "HAPPENING_NOW");
  return (
    <div role="status" className={`mt-4 rounded-xl border px-4 py-3 ${style.className}`}>
      <p className="font-semibold">{style.title}</p>
      {fair.phase === "HAPPENING_NOW" && current ? (
        <p className="text-sm">Until {formatTime(current.endsAt.split("T")[1])} today. Head over!</p>
      ) : null}
      {fair.statusNote ? <p className="text-sm">{fair.statusNote}</p> : null}
      {fair.phase === "POSTPONED" || fair.phase === "CANCELLED" || fair.phase === "CLOSED" ? (
        <p className="mt-1 text-xs opacity-75">Updated {formatUpdated(fair.statusUpdatedAt)}</p>
      ) : null}
    </div>
  );
}

const updatedFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** "17 Nov 2026, 11:14 am" in India time. */
function formatUpdated(iso: string) {
  return updatedFmt.format(new Date(iso));
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
