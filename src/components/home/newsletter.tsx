export function Newsletter() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-28">
      <div className="rounded-3xl border border-border bg-surface px-8 py-12 text-center backdrop-blur sm:px-16">
        <span className="rounded-full border border-border px-3 py-1 text-xs font-bold uppercase tracking-wide text-muted">
          Coming soon
        </span>
        <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          A letter from the founder
        </h2>
        <p className="mx-auto mt-4 max-w-[560px] leading-relaxed text-muted">
          We are preparing a newsletter on the law and your rights, written in
          plain language. It is not open for sign-ups yet.
        </p>
      </div>
    </section>
  );
}