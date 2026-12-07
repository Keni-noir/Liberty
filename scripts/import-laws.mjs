// Copies every law in src/data/laws into Supabase.
// Run it with: npm run laws:import

import { createClient } from "@supabase/supabase-js";
import { readdirSync, readFileSync } from "node:fs";

const DIR = "src/data/laws";

// Edit A: check every key we need before doing anything
const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "EMBED_SECRET",
];
for (const name of required) {
  if (!process.env[name]) {
    console.error(`Missing ${name} in .env.local`);
    process.exit(1);
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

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

// Edit B: turn text into 384 numbers, and split long sections into pieces
const FUNCTION_NAME = "embed";

async function embed(text) {
  const res = await fetch(`${url}/functions/v1/${FUNCTION_NAME}`, {
    method: "POST",
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      "x-embed-secret": process.env.EMBED_SECRET,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input: text }),
  });
  if (!res.ok) {
    console.error(`embed failed: ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  return res.json();
}

const MAX_WORDS = 300;
const words = (text) => text.split(/\s+/).filter(Boolean).length;

function split(provisions, lead = "", path = "") {
  const out = [];
  let group = [];
  let size = 0;

  const emit = () => {
    if (group.length === 0) return;
    const first = group[0].label;
    const last = group[group.length - 1].label;
    const range = first && last && first !== last ? `${first}–${last}` : first ?? "";
    out.push({
      label: path + range || null,
      text: [lead, flatten(group)].filter(Boolean).join(" "),
    });
    group = [];
    size = 0;
  };

  for (const p of provisions) {
    const w = words(flatten([p]));
    if (w > MAX_WORDS && p.children.length > 0) {
      emit();
      const innerLead = [lead, p.text].filter(Boolean).join(" ");
      out.push(...split(p.children, innerLead, path + (p.label ?? "")));
    } else {
      if (size + w > MAX_WORDS) emit();
      group.push(p);
      size += w;
    }
  }
  emit();
  return out;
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

  // 2. Build the section rows (a plain list, nothing sent yet)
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

  // 3. Send them: update existing sections, insert new ones
  check(
    (await supabase.from("sections").upsert(sectionRows, { onConflict: "law_id,number" })).error,
    "saving sections"
  );

  // 4. Remove sections that are no longer in the JSON
  const { data: existing, error: listError } = await supabase
    .from("sections")
    .select("number")
    .eq("law_id", lawId);
  check(listError, "listing sections");

  const keep = new Set(sectionRows.map((r) => r.number));
  const stale = existing.map((r) => r.number).filter((n) => !keep.has(n));
  if (stale.length > 0) {
    check(
      (await supabase.from("sections").delete().eq("law_id", lawId).in("number", stale)).error,
      "removing old sections"
    );
  }

  // 5. Edit C: split each section into pieces and store a vector for each
  const { data: saved, error: savedError } = await supabase
    .from("sections")
    .select("id, number")
    .eq("law_id", lawId);
  check(savedError, "reading section ids");
  const idByNumber = new Map(saved.map((r) => [r.number, r.id]));

  const chunkRows = [];
  for (const s of sectionRows) {
    const sectionId = idByNumber.get(s.number);
    if (!sectionId) {
      console.error(`No saved section found for number ${s.number}`);
      process.exit(1);
    }
    const pieces = split(s.provisions);
    for (let i = 0; i < pieces.length; i++) {
      const content = `${law.title}, section ${s.number}: ${s.marginal_note}. ${pieces[i].text}`;
      chunkRows.push({
        section_id: sectionId,
        position: i,
        label: pieces.length === 1 ? null : pieces[i].label,
        content,
        embedding: await embed(content),
      });
    }
  }

  check(
    (await supabase.from("section_chunks").delete().in("section_id", [...idByNumber.values()])).error,
    "removing old pieces"
  );
  check(
    (await supabase.from("section_chunks").insert(chunkRows)).error,
    "saving pieces"
  );

  // 6. Schedules: build, send, then remove any beyond the JSON's count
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
  check(
    (await supabase.from("schedules").upsert(scheduleRows, { onConflict: "law_id,position" })).error,
    "saving schedules"
  );
  check(
    (await supabase.from("schedules").delete().eq("law_id", lawId).gte("position", scheduleRows.length)).error,
    "removing old schedules"
  );

  console.log(
    `${law.slug}: ${sectionRows.length} sections, ${chunkRows.length} pieces, ${scheduleRows.length} schedules imported`
  );
}