import type { OllamaTool } from "@/services/ollama";

export const AGENT_TOOLS: OllamaTool[] = [
  {
    type: "function",
    function: {
      name: "search_documents",
      description:
        "Search uploaded documents for relevant information using semantic search.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query to find relevant document chunks",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "read_file",
      description: "Read the full text content of an uploaded document by name.",
      parameters: {
        type: "object",
        properties: {
          filename: {
            type: "string",
            description: "The name of the uploaded file to read",
          },
        },
        required: ["filename"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "web_search",
      description:
        "Search the internet for current information. Only use when the user has enabled web search.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The web search query",
          },
        },
        required: ["query"],
      },
    },
  },
];
