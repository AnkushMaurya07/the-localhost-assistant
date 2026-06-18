import "server-only";

import {
  DEFAULT_CHAT_MODEL,
  DEFAULT_EMBED_MODEL,
  OLLAMA_BASE_URL,
} from "@/lib/constants";

export interface OllamaModel {
  name: string;
  size: number;
  modified_at: string;
}

export interface OllamaMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_name?: string;
}

export interface OllamaTool {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

async function ollamaFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${OLLAMA_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Ollama error (${response.status}): ${text}`);
  }

  return response.json() as Promise<T>;
}

export async function checkOllamaConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(3000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function listModels(): Promise<OllamaModel[]> {
  const data = await ollamaFetch<{ models: OllamaModel[] }>("/api/tags");
  return data.models ?? [];
}

export async function hasModel(name: string): Promise<boolean> {
  const models = await listModels();
  return models.some(
    (m) => m.name === name || m.name.startsWith(`${name}:`)
  );
}

export async function pullModel(
  name: string,
  onProgress?: (status: string) => void
): Promise<void> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/pull`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, stream: true }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Failed to pull model: ${name}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    for (const line of chunk.split("\n").filter(Boolean)) {
      try {
        const json = JSON.parse(line) as { status?: string };
        if (json.status) onProgress?.(json.status);
      } catch {
        // ignore partial JSON
      }
    }
  }
}

export async function generateEmbedding(
  text: string,
  model = DEFAULT_EMBED_MODEL
): Promise<number[]> {
  const data = await ollamaFetch<{ embedding: number[] }>("/api/embeddings", {
    method: "POST",
    body: JSON.stringify({ model, prompt: text }),
  });
  return data.embedding;
}

export async function chatCompletion(
  messages: OllamaMessage[],
  model = DEFAULT_CHAT_MODEL,
  tools?: OllamaTool[]
): Promise<{ content: string; toolCalls: { name: string; arguments: Record<string, unknown> }[] }> {
  const body: Record<string, unknown> = {
    model,
    messages,
    stream: false,
  };

  if (tools?.length) {
    body.tools = tools;
  }

  const data = await ollamaFetch<{
    message: {
      content: string;
      tool_calls?: { function: { name: string; arguments: Record<string, unknown> } }[];
    };
  }>("/api/chat", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const toolCalls =
    data.message.tool_calls?.map((tc) => ({
      name: tc.function.name,
      arguments: tc.function.arguments,
    })) ?? [];

  return { content: data.message.content, toolCalls };
}

export function streamChat(
  messages: OllamaMessage[],
  model = DEFAULT_CHAT_MODEL
): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, messages, stream: true }),
        });

        if (!response.ok || !response.body) {
          const text = await response.text();
          controller.error(new Error(`Ollama stream error: ${text}`));
          return;
        }

        const reader = response.body.getReader();
        const encoder = new TextEncoder();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          for (const line of chunk.split("\n").filter(Boolean)) {
            try {
              const json = JSON.parse(line) as {
                message?: { content?: string };
                done?: boolean;
              };
              if (json.message?.content) {
                controller.enqueue(encoder.encode(json.message.content));
              }
              if (json.done) {
                controller.close();
                return;
              }
            } catch {
              // ignore partial JSON
            }
          }
        }

        controller.close();
      } catch (error) {
        controller.error(
          error instanceof Error ? error : new Error("Stream failed")
        );
      }
    },
  });
}
