import Link from "next/link";
import { getAllLaws } from "@/lib/laws";

export default function LawsPage() {
  const laws = getAllLaws();

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Laws Library
      </h1>
      <p className="mt-2 text-muted">Federal legislation of Nigeria.</p>

      <ul className="mt-8 space-y-4">
        {laws.map((law) => (
          <li key={law.slug}>
            <Link
              href={`/laws/${law.slug}`}
              className="block rounded-lg border border-border bg-surface p-4 hover:border-accent"
            >
              <h2 className="font-display text-lg font-semibold text-foreground">
                {law.title}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {law.year} ·{" "}
                {law.jurisdiction === "federal" ? "Federal" : "State"} ·{" "}
                {law.review.status === "reviewed"
                  ? "Reviewed"
                  : "Not yet reviewed"}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}