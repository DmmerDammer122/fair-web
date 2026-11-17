// Formatting helpers. Dates from the API are local India time without a zone ("2026-11-20T16:00:00"),
// so they are formatted as-is (via UTC) instead of being shifted by the server's time zone.

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
const rupeeFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function toUtc(date: string, time = "00:00") {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm));
}

/** "Fri, 20 Nov" */
export function formatDay(date: string) {
  return dayFmt.format(toUtc(date));
}

/** "4:00 pm" */
export function formatTime(time: string) {
  return timeFmt.format(toUtc("2000-01-01", time));
}

/** "2026-11-20T16:00:00" -> "Fri, 20 Nov · 4:00 pm" */
export function formatDateTime(localDateTime: string) {
  const [date, time] = localDateTime.split("T");
  return `${formatDay(date)} · ${formatTime(time)}`;
}

/** 300 -> "~5 hrs", 150 -> "~2.5 hrs", 45 -> "~45 min" */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `~${hours} ${hours === 1 ? "hr" : "hrs"}`;
}

/** 250000 paise -> "₹2,500"; 0 -> "Free" */
export function formatRupees(paise: number) {
  return paise === 0 ? "Free" : rupeeFmt.format(paise / 100);
}

const categoryEmoji: Record<string, string> = {
  "flea-market": "🛍️",
  "food-festival": "🍜",
  handicraft: "🧵",
  "farmers-market": "🥬",
  "festive-mela": "🪔",
  thrift: "👗",
  "night-market": "🌙",
  "plant-market": "🪴",
  "art-design": "🎨",
  "book-fair": "📚",
  "kids-family": "🎠",
  wellness: "🧘",
};

export function emojiFor(categorySlug: string) {
  return categoryEmoji[categorySlug] ?? "🎪";
}
