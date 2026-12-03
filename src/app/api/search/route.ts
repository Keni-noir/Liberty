import { NextResponse, type NextRequest } from "next/server";
import { searchSections } from "@/lib/search";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = await searchSections(q);

  return NextResponse.json({ query: q, count: results.length, results });
}