import Link from "next/link";
import { searchSections } from "@/lib/search";

// The database wraps matching words in **. Split on that marker:
// odd-numbered pieces are the highlighted ones.
function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-accent/20 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = query ? await searchSections(query) : [];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Search the laws
      </h1>

      <form action="/search" className="mt-6 flex gap-2">
        <input
          name="q"
          defaultValue={query}
          placeholder="e.g. road safety"
          className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-foreground"
        />
        <button
          type="submit"
          className="rounded-lg bg-accent-fill px-4 py-2 font-medium text-white"
        >
          Search
        </button>
      </form>

      {query && results.length === 0 && (
        <p className="mt-8 text-muted">
          No sections found for “{query}”. Liberty. can only search the laws in
          its library, and it does not guess. Try different words.
        </p>
      )}

      {results.length > 0 && (
        <>
          <p className="mt-8 text-sm text-muted">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
          <ul className="mt-4 space-y-4">
            {results.map((r) => (
              <li key={`${r.law_slug}-${r.section_number}`}>
                <Link
                  href={`/laws/${r.law_slug}#section-${r.section_number}`}
                  className="block rounded-lg border border-border bg-surface p-4 hover:border-accent"
                >
                  <p className="text-sm text-muted">{r.law_title}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
                    <span className="text-accent">{r.section_number}.</span>{" "}
                    {r.marginal_note}
                  </h2>
                  <p className="mt-2 text-sm text-foreground">
                    <Highlight text={r.snippet} />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}