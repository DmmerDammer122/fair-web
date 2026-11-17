import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-5xl" aria-hidden>
        🎪
      </p>
      <h1 className="mt-4 text-2xl font-bold">This fair isn&apos;t here</h1>
      <p className="mt-2 text-muted">It may have ended, been taken down, or the link is wrong.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-accent px-5 py-2.5 font-medium text-accent-ink">
        Browse fairs
      </Link>
    </div>
  );
}
