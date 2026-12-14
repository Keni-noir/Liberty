const reasons = [
  {
    letter: "A",
    title: "Knowledge",
    text: "The laws that govern you should be easy to find, whoever you are and however far you studied.",
  },
  {
    letter: "B",
    title: "Awareness and understanding",
    text: "Access should come with help to understand it, with no legal training needed.",
  },
  {
    letter: "C",
    title: "An informed society",
    text: "People who know their rights and responsibilities can engage with the legal system with confidence.",
  },
];

export function WhyLiberty() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-28">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        Why Liberty. exists
      </p>
      <h2 className="mt-3 max-w-[760px] font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
        People cannot use rights they do not know exist.
      </h2>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {reasons.map((r) => (
          <div
            key={r.letter}
            className="flex flex-col gap-3 rounded-3xl border border-border bg-surface p-8 backdrop-blur"
          >
            <span className="font-display text-5xl font-bold leading-none text-accent">
              {r.letter}
            </span>
            <h3 className="font-display text-xl font-bold text-foreground">
              {r.title}
            </h3>
            <p className="leading-relaxed text-muted">{r.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}