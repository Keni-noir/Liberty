import Link from "next/link";
import { searchSections } from "@/lib/search";
import { searchByMeaning, type MeaningResult } from "@/lib/semantic-search";
import { ExplainBox } from "@/components/explain-box";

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
  searchParams: Promise<{ q?: string; mode?: string }>;
}) {
  const { q = "", mode: rawMode } = await searchParams;
  const query = q.trim();
  const mode = rawMode === "meaning" ? "meaning" : "keyword";

  // Keyword search (unchanged)
  const results = mode === "keyword" && query ? await searchSections(query) : [];

  // Meaning search: if the embedding service is down, show a message, not a crash
  let meaningResults: MeaningResult[] = [];
  let failed = false;
  if (mode === "meaning" && query) {
    try {
      meaningResults = await searchByMeaning(query);
    } catch {
      failed = true;
    }
  }

  const tab = (active: boolean) =>
    `border-b-2 px-1 pb-2 text-sm font-medium ${
      active
        ? "border-accent text-foreground"
        : "border-transparent text-muted hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Search the laws
      </h1>

      <div className="mt-6 flex gap-6 border-b border-border">
        <Link
          href={`/search?mode=keyword&q=${encodeURIComponent(query)}`}
          className={tab(mode === "keyword")}
        >
          By keyword
        </Link>
        <Link
          href={`/search?mode=meaning&q=${encodeURIComponent(query)}`}
          className={tab(mode === "meaning")}
        >
          By meaning
        </Link>
      </div>

      <form action="/search" className="mt-6 flex gap-2">
        <input type="hidden" name="mode" value={mode} />
        <input
          name="q"
          defaultValue={query}
          placeholder={
            mode === "meaning"
              ? "e.g. how long does a public office have to reply to my request"
              : "e.g. road safety"
          }
          className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-foreground"
        />
        <button
          type="submit"
          className="rounded-lg bg-accent-fill px-4 py-2 font-medium text-white"
        >
          Search
        </button>
      </form>

      {/* ---------- Keyword mode ---------- */}
      {mode === "keyword" && query && results.length === 0 && (
        <p className="mt-8 text-muted">
          No sections found for “{query}”. Liberty. can only search the laws in
          its library, and it does not guess. Try different words.
        </p>
      )}

      {mode === "keyword" && results.length > 0 && (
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

      {/* ---------- Meaning mode ---------- */}
      {mode === "meaning" && query && failed && (
        <p className="mt-8 text-muted">
          Search by meaning is not available right now. Please try again, or use
          search by keyword.
        </p>
      )}

      {mode === "meaning" && query && !failed && meaningResults.length === 0 && (
        <p className="mt-8 text-muted">
          Liberty. can’t answer this from the laws it has. It only covers the
          laws in its library, and it does not guess. Try rephrasing, or use
          search by keyword.
        </p>
      )}

      {mode === "meaning" && meaningResults.length > 0 && (
        <>
          <p className="mt-8 text-sm text-muted">
            These sections look closest in meaning to your question. They are
            suggestions, not answers: read the section to check, and this is
            legal information, not legal advice.
          </p>
          <ExplainBox key={query} question={query} />
          <ul className="mt-4 space-y-4">
            {meaningResults.map((r) => (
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
                  {r.piece_label && (
                    <p className="mt-2 text-sm text-muted">
                      Closest part: {r.piece_label}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}