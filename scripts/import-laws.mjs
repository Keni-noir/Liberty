// Copies every law in src/data/laws into Supabase.
// Run it with: npm run laws:import

import { createClient } from "@supabase/supabase-js";
import { readdirSync, readFileSync } from "node:fs";

const DIR = "src/data/laws";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key);

// Stop with a clear message if a database call failed
function check(error, what) {
  if (error) {
    console.error(`Failed while ${what}: ${error.message}`);
    process.exit(1);
  }
}

// Turn a nested list of provisions into one plain string for searching
function flatten(provisions) {
  return provisions
    .map((p) => [p.text, flatten(p.children)].filter(Boolean).join(" "))
    .join(" ");
}

for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
  const law = JSON.parse(readFileSync(`${DIR}/${file}`, "utf8"));

  // 1. The law itself. If the slug already exists, update it.
  const { data, error } = await supabase
    .from("laws")
    .upsert(
      {
        slug: law.slug,
        title: law.title,
        year: law.year,
        act_number: law.actNumber,
        jurisdiction: law.jurisdiction,
        commencement: law.commencement,
        text_fidelity: law.textFidelity,
        review_status: law.review.status,
        reviewed_by: law.review.reviewedBy,
        last_reviewed: law.review.lastReviewed,
        source_name: law.source.name,
        original_pdf: law.source.originalPdf,
      },
      { onConflict: "slug" }
    )
    .select("id")
    .single();
  check(error, `saving ${law.slug}`);
  const lawId = data.id;

  // 2. Clear the old sections and schedules so a re-run never duplicates
  check((await supabase.from("sections").delete().eq("law_id", lawId)).error, "clearing sections");
  check((await supabase.from("schedules").delete().eq("law_id", lawId)).error, "clearing schedules");

  // 3. Sections, in order, each remembering its Part
  let position = 0;
  const sectionRows = law.parts.flatMap((part) =>
    part.sections.map((s) => ({
      law_id: lawId,
      position: position++,
      part_number: part.number,
      part_title: part.title,
      number: s.number,
      marginal_note: s.marginalNote,
      provisions: s.provisions,
      body: flatten(s.provisions),
    }))
  );
  check((await supabase.from("sections").insert(sectionRows)).error, "inserting sections");

  // 4. Schedules
  const scheduleRows = law.schedules.map((sch, i) => ({
    law_id: lawId,
    position: i,
    kind: sch.kind,
    title: sch.title,
    introduced_by: sch.introducedBy,
    heading: sch.heading,
    content:
      sch.kind === "provisions"
        ? sch.provisions
        : { columns: sch.columns, rows: sch.rows },
  }));
  check((await supabase.from("schedules").insert(scheduleRows)).error, "inserting schedules");

  console.log(`${law.slug}: ${sectionRows.length} sections, ${scheduleRows.length} schedules imported`);
}