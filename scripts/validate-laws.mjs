// Checks every law file in src/data/laws before it can reach the site.
// Run it with: npm run laws:validate

import { readdirSync, readFileSync } from "node:fs";

const DIR = "src/data/laws";

// Facts we know about specific laws. A wrong count means something was lost or added.
const KNOWN = {
  "frsc-act-2007": { sections: 31, tableRows: { "Second Schedule": 37 } },
  "foi-act-2011": { sections: 32, tableRows: {} },
};

const problems = [];

// Visit a provision and everything nested inside it
function walk(provisions, visit) {
  for (const p of provisions) {
    visit(p);
    walk(p.children, visit);
  }
}

for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
  const law = JSON.parse(readFileSync(`${DIR}/${file}`, "utf8"));
  const bad = (msg) => problems.push(`${file}: ${msg}`);

  // 1. Identity
  if (!law.title) bad("missing title");
  if (!Number.isInteger(law.year)) bad("year must be a whole number");
  if (!["federal", "state"].includes(law.jurisdiction)) bad("jurisdiction must be federal or state");
  if (law.slug !== file.replace(".json", "")) bad(`slug "${law.slug}" must match the file name`);
  if (!["summary", "verbatim"].includes(law.textFidelity)) bad("textFidelity must be summary or verbatim");
  if (!law.source?.name) bad("source.name is empty: say where the text came from");

  // 2. Review fields: never claim more than what happened
  const r = law.review;
  if (!["unreviewed", "reviewed"].includes(r?.status)) bad("review.status must be unreviewed or reviewed");
  if (r?.status === "reviewed" && (!r.reviewedBy || !r.lastReviewed))
    bad("marked reviewed but reviewedBy or lastReviewed is empty");
  if (r?.status === "unreviewed" && (r.reviewedBy || r.lastReviewed))
    bad("marked unreviewed but has a reviewer or date");
  if (law.textFidelity === "summary" && r?.status === "reviewed")
    bad("a summary cannot be marked reviewed as official text");

  // 3. Sections run 1, 2, 3 ... with no gaps (12A style numbers allowed)
  const sections = law.parts.flatMap((p) => p.sections);
  let expected = 1;
  for (const s of sections) {
    const base = parseInt(s.number, 10);
    if (base === expected) expected++;
    else if (base !== expected - 1) {
      bad(`section ${s.number} is out of order (expected ${expected})`);
      expected = base + 1; // carry on from here, so one gap gives one message
    }
  }

  // 4. Every section and provision has content, tidy text
  const checkText = (where, text) => {
    if (text !== text.trim()) bad(`${where}: text has spaces at the start or end`);
    if (/\s{2,}/.test(text)) bad(`${where}: text has a double space`);
    if (text.includes("*")) bad(`${where}: text contains a markdown asterisk`);
  };
  for (const s of sections) {
    if (!s.marginalNote) bad(`section ${s.number} has no marginal note`);
    if (s.provisions.length === 0) bad(`section ${s.number} has no text`);
    walk(s.provisions, (p) => {
      if (!p.text) bad(`section ${s.number}: empty text for ${p.label}`);
      checkText(`section ${s.number} ${p.label ?? ""}`, p.text);
    });
  }

  // 5. Schedules
  for (const sch of law.schedules) {
    if (sch.kind === "provisions") {
      walk(sch.provisions, (p) => {
        // Only a numbered paragraph that holds sub-paragraphs may have empty text
        if (!p.text && p.children.length === 0) bad(`${sch.title}: empty text for ${p.label}`);
        checkText(`${sch.title} ${p.label ?? ""}`, p.text);
      });
    } else if (sch.kind === "table") {
      sch.rows.forEach((row, i) => {
        if (row.number !== String(i + 1)) bad(`${sch.title}: row ${row.number} is out of order`);
        if (row.cells.length !== sch.columns.length) bad(`${sch.title} row ${row.number}: wrong number of cells`);
        row.cells.forEach((c) => checkText(`${sch.title} row ${row.number}`, c));
      });
    } else {
      bad(`${sch.title}: unknown schedule kind "${sch.kind}"`);
    }
  }

  // 6. Known counts for this law
  const known = KNOWN[law.slug];
  if (known) {
    if (sections.length !== known.sections) bad(`expected ${known.sections} sections, found ${sections.length}`);
    for (const [title, count] of Object.entries(known.tableRows)) {
      const sch = law.schedules.find((s) => s.title === title);
      if (!sch || sch.rows.length !== count) bad(`expected ${count} rows in ${title}`);
    }
  }

  console.log(`${file}: "${law.title}" · ${sections.length} sections · ${law.schedules.length} schedules`);
}

if (problems.length) {
  console.error("\nProblems found:");
  problems.forEach((p) => console.error(" - " + p));
  process.exit(1);
}
console.log("All law files passed.");