import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR } from "@/lib/constants";
import { searchChunks } from "@/services/lancedb";
import { searchWeb } from "@/services/web-search";
import type { AppSettings, SourceCitation } from "@/types";

export interface ToolExecutionResult {
  content: string;
  sources?: SourceCitation[];
  usedWebSearch?: boolean;
}

export async function executeTool(
  name: string,
  args: Record<string, unknown>,
  settings: AppSettings
): Promise<ToolExecutionResult> {
  switch (name) {
    case "search_documents": {
      const query = String(args.query ?? "");
      const chunks = await searchChunks(query, settings.embedModel);
      if (chunks.length === 0) {
        return { content: "No relevant document chunks found." };
      }
      return {
        content: chunks
          .map(
            (c, i) =>
              `[${i + 1}] From "${c.documentName}":\n${c.text}`
          )
          .join("\n\n"),
        sources: chunks.map((c) => ({
          title: c.documentName,
          url: "",
          snippet: c.text.slice(0, 200),
        })),
      };
    }

    case "read_file": {
      const filename = String(args.filename ?? "");
      const metaPath = path.join(DATA_DIR, "documents", "index.json");
      let docs: { id: string; name: string; textPath: string }[] = [];
      try {
        const raw = await fs.readFile(metaPath, "utf-8");
        docs = JSON.parse(raw);
      } catch {
        return { content: "No documents have been uploaded yet." };
      }

      const doc = docs.find(
        (d) => d.name.toLowerCase() === filename.toLowerCase()
      );
      if (!doc) {
        return {
          content: `File "${filename}" not found. Available: ${docs.map((d) => d.name).join(", ") || "none"}`,
        };
      }
      const content = await fs.readFile(doc.textPath, "utf-8");
      return {
        content,
        sources: [{ title: doc.name, url: "", snippet: content.slice(0, 200) }],
      };
    }

    case "web_search": {
      if (!settings.webSearchEnabled) {
        return {
          content: "Web search is disabled. Enable it in Settings.",
        };
      }
      const query = String(args.query ?? "");
      const results = await searchWeb(
        query,
        settings.webSearchApiKey,
        settings.webSearchProvider
      );
      if (results.length === 0) {
        return { content: "No web search results found." };
      }
      return {
        content: results
          .map(
            (r, i) =>
              `[${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`
          )
          .join("\n\n"),
        sources: results.map((r) => ({
          title: r.title,
          url: r.url,
          snippet: r.snippet,
        })),
        usedWebSearch: true,
      };
    }

    default:
      return { content: `Unknown tool: ${name}` };
  }
}
