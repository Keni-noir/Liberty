import { NextResponse } from "next/server";
import { searchByMeaning } from "@/lib/semantic-search";
import { explain } from "@/lib/explain";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  try {
    const results = await searchByMeaning(q);
    const explanation = await explain(q, results);
    return NextResponse.json({ query: q, explanation });
  } catch (err) {
    console.error("explain route failed:", err);
    return NextResponse.json(
      { error: "Explanation is unavailable right now." },
      { status: 502 }
    );
  }
}