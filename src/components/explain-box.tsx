"use client";

import { useState } from "react";
import Link from "next/link";

type Source = {
  n: number;
  law_slug: string;
  law_title: string;
  section_number: string;
  marginal_note: string;
};

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "answer"; text: string; sources: Source[] }
  | { kind: "none" }
  | { kind: "error" };

export function ExplainBox({ question }: { question: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function run() {
    setState({ kind: "loading" });
    try {
      const res = await fetch(`/api/explain?q=${encodeURIComponent(question)}`);
      if (!res.ok) throw new Error("request failed");
      const { explanation } = await res.json();
      setState(
        explanation.answerable
          ? { kind: "answer", text: explanation.text, sources: explanation.sources }
          : { kind: "none" }
      );
    } catch {
      setState({ kind: "error" });
    }
  }

  // Turn "[2]" markers in the text into links to the real section
  function renderText(text: string, sources: Source[]) {
    return text.split(/(\[\d+\])/g).map((part, i) => {
      const match = part.match(/^\[(\d+)\]$/);
      const source = match && sources.find((s) => s.n === Number(match[1]));
      if (!source) return <span key={i}>{part}</span>;
      return (
        <sup key={i}>
          <Link
            href={`/laws/${source.law_slug}#section-${source.section_number}`}
            className="text-accent hover:underline"
          >
            [{source.n}]
          </Link>
        </sup>
      );
    });
  }

  if (state.kind === "idle" || state.kind === "loading") {
    return (
      <button
        type="button"
        onClick={run}
        disabled={state.kind === "loading"}
        className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-accent disabled:opacity-60"
      >
        {state.kind === "loading"
          ? "Explaining…"
          : "Explain these sections in plain English"}
      </button>
    );
  }

  if (state.kind === "error") {
    return (
      <p className="mt-4 text-sm text-muted">
        The explanation is not available right now. Please try again in a minute.
        The sections below are still the law as it is written.
      </p>
    );
  }

  if (state.kind === "none") {
    return (
      <p className="mt-4 text-sm text-muted">
        The sections found do not clearly answer this question, so Liberty. will
        not guess. Read the sections below, or try rephrasing.
      </p>
    );
  }

  return (
    <div className="mt-4 rounded-lg border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        AI explanation — not the law
      </p>
      <p className="mt-2 text-foreground">{renderText(state.text, state.sources)}</p>
      <p className="mt-3 text-sm text-muted">Based on:</p>
      <ul className="mt-1 space-y-1 text-sm">
        {state.sources.map((s) => (
          <li key={s.n}>
            <Link
              href={`/laws/${s.law_slug}#section-${s.section_number}`}
              className="text-accent hover:underline"
            >
              [{s.n}] {s.law_title}, section {s.section_number}: {s.marginal_note}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        This summary may be incomplete or wrong. Always read the section itself.
        Legal information, not legal advice.
      </p>
    </div>
  );
}