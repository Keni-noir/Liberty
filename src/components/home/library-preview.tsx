import Link from "next/link";
import { getAllLaws } from "@/lib/laws";

export async function LibraryPreview() {
  const laws = await getAllLaws();

  return (
    <section id="library" className="mx-auto max-w-[1200px] px-6 pb-28">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        The laws library
      </p>
      <h2 className="mt-3 max-w-[760px] font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
        Federal laws, in one place.
      </h2>

      <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-surface backdrop-blur">
        {laws.map((law, i) => (
          <div
            key={law.slug}
            className={`flex flex-wrap items-center justify-between gap-4 px-7 py-5 ${
              i > 0 ? "border-t border-border" : ""
            }`}
          >
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">
                {law.title}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {law.year} · Federal ·{" "}
                {law.review.lastReviewed
                  ? `Last reviewed ${law.review.lastReviewed}`
                  : "Not yet reviewed by a lawyer"}
              </p>
            </div>
            <Link
              href={`/laws/${law.slug}`}
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent"
            >
              Read
            </Link>
          </div>
        ))}
      </div>

      <Link
        href="/laws"
        className="mt-6 inline-block text-sm font-semibold text-accent hover:underline"
      >
        Browse the whole library
      </Link>
    </section>
  );
}