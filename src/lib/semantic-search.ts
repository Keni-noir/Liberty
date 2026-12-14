import { supabase } from "@/lib/supabase";
import { fetchWithRetry } from "@/lib/fetch-retry";
import { rewriteQuestion } from "@/lib/rewrite-question";

export type MeaningResult = {
  law_slug: string;
  law_title: string;
  section_number: string;
  marginal_note: string;
  piece_label: string | null;
  content: string;
  similarity: number;
};

// First filter only: below this, nothing is close enough to show.
// The real "can this be answered?" check happens in the AI step (Segment 5).
export const MIN_SIMILARITY = 0.85;

// Turn the question into 384 numbers, using the same model that embedded the laws
async function embedQuestion(question: string): Promise<number[]> {
  const res = await fetchWithRetry(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/embed`,
    {
      method: "POST",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        "x-embed-secret": process.env.EMBED_SECRET!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input: question }),
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error(`embed failed: ${res.status}`);
  return res.json();
}

// One search with one wording (this is your old searchByMeaning, renamed)
async function searchOnce(
  question: string,
  limit = 8
): Promise<MeaningResult[]> {
  const q = question.trim();
  if (q.length < 3) return [];

  const embedding = await embedQuestion(q);
  const { data, error } = await supabase.rpc("match_sections", {
    query_embedding: embedding,
    max_results: limit,
  });
  if (error) throw new Error(error.message);
  return (data as MeaningResult[]).filter((r) => r.similarity >= MIN_SIMILARITY);
}

// Search with the user's own words first. Only if nothing clears the floor,
// ask the AI to restate the question in legal wording and try once more.
export async function searchByMeaning(
  question: string,
  limit = 8
): Promise<MeaningResult[]> {
  const first = await searchOnce(question, limit);
  if (first.length > 0) return first;

  const rewritten = await rewriteQuestion(question);
  if (!rewritten) return first;

  return searchOnce(rewritten, limit);
}