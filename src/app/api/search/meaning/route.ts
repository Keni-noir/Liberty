import { NextResponse } from "next/server";
import { searchByMeaning } from "@/lib/semantic-search";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  try {
    const results = await searchByMeaning(q);
    return NextResponse.json({ query: q, count: results.length, results });
  } catch (err) {
    console.error("meaning search route failed:", err);
    return NextResponse.json(
      { error: "Search is unavailable right now." },
      { status: 502 }
    );
  }
}