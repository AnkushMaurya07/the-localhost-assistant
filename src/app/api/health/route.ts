import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import {
  DEFAULT_CHAT_MODEL,
  DEFAULT_EMBED_MODEL,
  DATA_DIR,
} from "@/lib/constants";
import { ensureDataDir } from "@/services/document-parser";
import {
  checkOllamaConnection,
  hasModel,
  listModels,
} from "@/services/ollama";
import type { HealthStatus } from "@/types";

export async function GET() {
  try {
    await ensureDataDir(DATA_DIR);
    await fs.access(DATA_DIR);

    const ollama = await checkOllamaConnection();
    let models: string[] = [];
    let chatModel = false;
    let embedModel = false;

    if (ollama) {
      const modelList = await listModels();
      models = modelList.map((m) => m.name);
      chatModel = await hasModel(DEFAULT_CHAT_MODEL);
      embedModel = await hasModel(DEFAULT_EMBED_MODEL);
    }

    const status: HealthStatus = {
      ready: ollama && chatModel && embedModel,
      ollama,
      chatModel,
      embedModel,
      dataDir: true,
      models,
      message: !ollama
        ? "Ollama is not running. Install from ollama.com and start it."
        : !chatModel
          ? `Chat model "${DEFAULT_CHAT_MODEL}" not found. Pull it in Setup.`
          : !embedModel
            ? `Embedding model "${DEFAULT_EMBED_MODEL}" not found. Pull it in Setup.`
            : undefined,
    };

    return NextResponse.json(status);
  } catch (error) {
    const status: HealthStatus = {
      ready: false,
      ollama: false,
      chatModel: false,
      embedModel: false,
      dataDir: false,
      models: [],
      message:
        error instanceof Error ? error.message : "Health check failed",
    };
    return NextResponse.json(status, { status: 500 });
  }
}
