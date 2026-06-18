import { NextRequest, NextResponse } from "next/server";
import { RAG_TOP_K } from "@/lib/constants";
import { searchChunks } from "@/services/lancedb";

export async function POST(request: NextRequest) {
  try {
    const { query, embedModel } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "Query required" }, { status: 400 });
    }

    const chunks = await searchChunks(
      query,
      embedModel ?? "nomic-embed-text",
      RAG_TOP_K
    );

    return NextResponse.json({ chunks });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Search failed" },
      { status: 500 }
    );
  }
}
