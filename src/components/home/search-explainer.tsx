import Link from "next/link";

export function SearchExplainer() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-28">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        Issue-based search
      </p>
      <h2 className="mt-3 max-w-[760px] font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
        Start with your problem, not a statute name.
      </h2>
      <p className="mt-4 max-w-[640px] text-lg leading-relaxed text-muted">
        Liberty. reads your question, finds the Federal laws in the library that
        may apply, and takes you to the exact sections.
      </p>

      <div className="mt-10 grid items-start gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-3xl border border-accent bg-surface p-7 backdrop-blur">
          <span className="self-start rounded-full bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">
            Your question
          </span>
          <p className="text-xl leading-snug text-foreground">
            “What is the penalty for driving without a licence?”
          </p>
          <p className="text-sm text-muted">
            Example. Real searches show results from the library.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-3xl border border-border bg-surface p-6 backdrop-blur">
            <span className="self-start rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-background">
              May be relevant
            </span>
            <h3 className="font-display text-xl font-bold text-foreground">
              Federal Road Safety Commission (Establishment) Act, 2007
            </h3>
            <p className="text-sm text-muted">
              Section 23 · Drivers of motor vehicles to have licences.
            </p>
            <p className="leading-relaxed text-foreground">
              Why it may apply: it makes it an offence to drive on a highway
              without a valid driver’s licence.
            </p>
            <div className="mt-1 flex flex-wrap gap-5 text-sm font-semibold">
              <Link
                href="/laws/frsc-act-2007#section-23"
                className="text-accent hover:underline"
              >
                Read the section
              </Link>
              <Link
                href="/laws/frsc-act-2007"
                className="text-accent hover:underline"
              >
                Open the full Act
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-3xl border border-border bg-surface p-6 backdrop-blur">
            <span className="self-start rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-background">
              May be relevant
            </span>
            <h3 className="font-display text-xl font-bold text-foreground">
              Federal Road Safety Commission (Establishment) Act, 2007
            </h3>
            <p className="text-sm text-muted">
              Section 27 · Offences in respect of which penalties are not
              elsewhere prescribed.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 px-5 py-4 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
            <b>What Liberty. cannot answer.</b> If the Federal laws here do not
            cover your question, we say so. We never invent a law.
          </div>
        </div>
      </div>
    </section>
  );
}