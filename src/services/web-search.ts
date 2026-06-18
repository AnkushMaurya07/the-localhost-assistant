import "server-only";

import type { WebSearchResult } from "@/types";

export async function searchWeb(
  query: string,
  apiKey: string,
  provider: "tavily" | "brave" = "tavily"
): Promise<WebSearchResult[]> {
  if (!apiKey) {
    throw new Error("Web search API key is required");
  }

  if (provider === "tavily") {
    return searchTavily(query, apiKey);
  }

  return searchBrave(query, apiKey);
}

async function searchTavily(
  query: string,
  apiKey: string
): Promise<WebSearchResult[]> {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      max_results: 5,
      include_answer: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Tavily search failed: ${response.statusText}`);
  }

  const data = (await response.json()) as {
    results: { title: string; url: string; content: string }[];
  };

  return data.results.map((r) => ({
    title: r.title,
    url: r.url,
    snippet: r.content,
  }));
}

async function searchBrave(
  query: string,
  apiKey: string
): Promise<WebSearchResult[]> {
  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", query);
  url.searchParams.set("count", "5");

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`Brave search failed: ${response.statusText}`);
  }

  const data = (await response.json()) as {
    web?: { results: { title: string; url: string; description: string }[] };
  };

  return (data.web?.results ?? []).map((r) => ({
    title: r.title,
    url: r.url,
    snippet: r.description,
  }));
}
