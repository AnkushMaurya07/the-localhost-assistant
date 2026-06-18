import { NextResponse } from "next/server";
import { checkOllamaConnection, listModels } from "@/services/ollama";

export async function GET() {
  try {
    const connected = await checkOllamaConnection();
    if (!connected) {
      return NextResponse.json(
        { error: "Ollama is not running", models: [] },
        { status: 503 }
      );
    }

    const models = await listModels();
    return NextResponse.json({
      models: models.map((m) => ({
        name: m.name,
        size: m.size,
        modifiedAt: m.modified_at,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to list models",
        models: [],
      },
      { status: 500 }
    );
  }
}
