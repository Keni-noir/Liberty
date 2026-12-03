export type Provision = {
  /** "(1)", "(a)", "(i)", or "1." for a Schedule paragraph; null when the text has no label */
  label: string | null;
  /** Empty only for a numbered Schedule paragraph that just holds sub-paragraphs (First Schedule 3, 4, 5) */
  text: string;
  /** smaller pieces nested inside this one */
  children: Provision[];
};

export type Section = {
  /** a string, because real Acts have sections like "12A" */
  number: string;
  /** the note printed beside the section in the gazette */
  marginalNote: string;
  provisions: Provision[];
};

export type Part = {
  /** Roman numeral, e.g. "I" */
  number: string;
  title: string;
  sections: Section[];
};

export type Schedule =
  | {
      kind: "provisions";
      title: string; // "First Schedule"
      introducedBy: string; // "Section 1 (3)"
      heading: string | null;
      provisions: Provision[];
    }
  | {
      kind: "table";
      title: string; // "Second Schedule"
      introducedBy: string; // "Section 10 (9)"
      heading: string | null;
      columns: string[]; // ["Offences", "Penalties"]
      rows: { number: string; cells: string[] }[];
    };

/** "summary" = our paraphrase, never shown as the law. "verbatim" = word for word from the source. */
export type TextFidelity = "summary" | "verbatim";

export type ReviewStatus = "unreviewed" | "reviewed";

export type Law = {
  slug: string; // used in the URL, e.g. "frsc-act-2007"
  title: string;
  year: number;
  actNumber: string | null; // "2007 Act No. 22"
  jurisdiction: "federal" | "state";
  commencement: string | null; // "25th May 2007"
  textFidelity: TextFidelity;
  review: {
    status: ReviewStatus;
    reviewedBy: string | null;
    /** ISO date such as "2026-12-01"; shown to readers as "Last reviewed" */
    lastReviewed: string | null;
  };
  source: {
    /** where the text came from and how it was checked */
    name: string;
    /** path to the original PDF once we store it, so readers can download it */
    originalPdf: string | null;
  };
  parts: Part[];
  schedules: Schedule[];
};