import type { SourceCitation } from "@/types";

export interface ChatMetadata {
  sources: SourceCitation[];
  usedWebSearch: boolean;
  toolsUsed: string[];
}

export function parseChatMetadata(headers: Headers): ChatMetadata {
  const sources: SourceCitation[] = [];
  let usedWebSearch = false;
  let toolsUsed: string[] = [];

  try {
    const rag = headers.get("X-RAG-Sources");
    if (rag) sources.push(...JSON.parse(rag));

    const web = headers.get("X-Web-Sources");
    if (web) {
      sources.push(...JSON.parse(web));
      usedWebSearch = true;
    }

    const tools = headers.get("X-Tools-Used");
    if (tools) toolsUsed = JSON.parse(tools);
  } catch {
    // ignore malformed metadata
  }

  return { sources, usedWebSearch, toolsUsed };
}

export function buildChatHeaders(metadata: ChatMetadata): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-cache",
  };

  if (metadata.sources.length > 0) {
    const ragSources = metadata.sources.filter((s) => !s.url);
    const webSources = metadata.sources.filter((s) => s.url);

    if (ragSources.length > 0) {
      headers["X-RAG-Sources"] = JSON.stringify(ragSources);
    }
    if (webSources.length > 0) {
      headers["X-Web-Sources"] = JSON.stringify(webSources);
    }
  }

  if (metadata.toolsUsed.length > 0) {
    headers["X-Tools-Used"] = JSON.stringify(metadata.toolsUsed);
  }

  if (metadata.usedWebSearch) {
    headers["X-Used-Web-Search"] = "true";
  }

  return headers;
}
