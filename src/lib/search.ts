import { supabase } from "./supabase";

export type SearchResult = {
  law_slug: string;
  law_title: string;
  section_number: string;
  marginal_note: string;
  snippet: string;
  score: number;
};

export async function searchSections(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const { data, error } = await supabase.rpc("search_sections", { q });
  if (error) throw new Error(error.message);

  return data ?? [];
}