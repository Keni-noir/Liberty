export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Soft blue glow, visible in dark mode only */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-220px] -z-10 h-[640px] w-[640px] -translate-x-1/2 rounded-full bg-accent-fill opacity-0 blur-[120px] dark:opacity-30"
      />

      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-7 px-6 pb-24 pt-20 text-center">
        <span className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-muted">
          Access to law for every Nigerian
        </span>

        <h1 className="font-display text-5xl font-bold leading-none tracking-tight text-foreground sm:text-7xl lg:text-8xl">
          Let all men <span className="text-accent">be free.</span>
        </h1>

        <p className="max-w-[620px] text-lg leading-relaxed text-muted sm:text-xl">
          Liberty. is a free platform to find, read and understand the laws that
          govern your life. You do not need to know the law to begin.
        </p>

        <form
          action="/search"
          className="w-full max-w-[760px] rounded-3xl border border-border bg-surface p-5 text-left backdrop-blur"
        >
          <input type="hidden" name="mode" value="meaning" />
          <label htmlFor="situation" className="text-sm font-semibold text-foreground">
            Describe your situation in your own words
          </label>
          <textarea
            id="situation"
            name="q"
            rows={3}
            required
            minLength={3}
            placeholder="e.g. A traffic officer stopped me and asked for my documents. What does the law say?"
            className="mt-3 w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-lg text-foreground placeholder:text-muted"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted">
              Searches Federal legislation in the library. Not legal advice.
            </span>
            <button
              type="submit"
              className="rounded-xl bg-accent px-6 py-3 font-semibold text-background"
            >
              Find the law
            </button>
          </div>
        </form>

        <ul className="flex flex-wrap justify-center gap-2.5">
          {["Federal laws first", "Official text always one click away", "Free to use"].map(
            (text) => (
              <li
                key={text}
                className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted"
              >
                {text}
              </li>
            )
          )}
        </ul>
      </div>
    </section>
  );
}