import { notFound } from "next/navigation";
import { getLaw, getSections } from "@/lib/laws";
import { Provisions } from "@/components/provisions";

export default async function LawPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const law = getLaw(slug);

  if (!law) notFound();

  const sections = getSections(law);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        {law.title}
      </h1>
      <p className="mt-2 text-muted">
        {law.actNumber} · {law.year}
      </p>

      <div className="mt-6 rounded-lg border border-border bg-surface p-4 text-sm text-muted">
        <p className="font-medium text-foreground">
          {law.review.status === "reviewed"
            ? `Reviewed by ${law.review.reviewedBy}`
            : "Not yet reviewed by a lawyer"}
        </p>
        <p className="mt-1">
          Last reviewed: {law.review.lastReviewed ?? "never"}
        </p>
        <p className="mt-1">Source: {law.source.name}</p>
        <p className="mt-3">
          Liberty. provides legal information, not legal advice.
        </p>
      </div>
      <nav aria-label="Sections" className="mt-6">
        <details className="rounded-lg border border-border bg-surface p-4">
          <summary className="cursor-pointer font-medium text-foreground">
            Jump to a section
          </summary>
          <ul className="mt-3 space-y-1 text-sm">
            {sections.map((section) => (
            <li key={section.number}>
              <a
                href={`#section-${section.number}`}
                className="text-accent hover:underline"
              >
                {section.number}. {section.marginalNote}
              </a>
            </li>
            ))}
          </ul>
      </details>
      </nav>
      {sections.map((section) => (
        <section
          key={section.number}
          id={`section-${section.number}`}
          className="mt-10"
        >
          <h2 className="font-display text-xl font-semibold text-foreground">
            <span className="text-accent">{section.number}.</span>{" "}
            {section.marginalNote}
          </h2>
          <div className="mt-3 text-foreground">
            <Provisions items={section.provisions} />
          </div>
        </section>
      ))}

      {law.schedules.map((schedule) => (
        <section key={schedule.title} className="mt-12">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {schedule.title}
          </h2>
          <p className="mt-1 text-sm text-muted">{schedule.introducedBy}</p>
          {schedule.heading && (
            <h3 className="mt-4 font-medium text-foreground">
              {schedule.heading}
            </h3>
          )}

          {schedule.kind === "provisions" ? (
            <div className="mt-3 text-foreground">
              <Provisions items={schedule.provisions} />
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm text-foreground">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="py-2 pr-4 font-medium">No.</th>
                    {schedule.columns.map((col, i) => (
                      <th key={i} className="py-2 pr-4 font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedule.rows.map((row) => (
                    <tr
                      key={row.number}
                      className="border-b border-border align-top"
                    >
                      <td className="py-2 pr-4 text-muted">{row.number}</td>
                      {row.cells.map((cell, i) => (
                        <td key={i} className="py-2 pr-4">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}