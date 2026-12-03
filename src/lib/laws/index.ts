import frscAct from "@/data/laws/frsc-act-2007.json";
import foiAct from "@/data/laws/foi-act-2011.json";
import type { Law, Section } from "./types";

export type { Law, Section, Part, Provision, Schedule } from "./types";

const laws = [frscAct, foiAct] as Law[];

export function getAllLaws(): Law[] {
  return laws;
}

export function getLaw(slug: string): Law | undefined {
  return laws.find((law) => law.slug === slug);
}

export function getSections(law: Law): Section[] {
  return law.parts.flatMap((part) => part.sections);
}