import { NextRequest, NextResponse } from "next/server";
import { RAG_TOP_K } from "@/lib/constants";
import { buildChatHeaders } from "@/lib/chat-metadata";
import { AGENT_TOOLS } from "@/features/ai/tools/definitions";
import { executeTool } from "@/features/ai/tools/executor";
import { searchChunks } from "@/services/lancedb";
import {
  chatCompletion,
  streamChat,
  type OllamaMessage,
} from "@/services/ollama";
import type { AppSettings, SourceCitation } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      messages,
      model,
      stream = true,
      useRag = false,
      useTools = false,
      settings,
    } = body as {
      messages: OllamaMessage[];
      model: string;
      stream?: boolean;
      useRag?: boolean;
      useTools?: boolean;
      settings?: AppSettings;
    };

    if (!model?.trim()) {
      return NextResponse.json({ error: "Model is required" }, { status: 400 });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages are required" },
        { status: 400 }
      );
    }

    const appSettings: AppSettings = settings ?? {
      chatModel: model,
      embedModel: "nomic-embed-text",
      webSearchEnabled: false,
      webSearchApiKey: "",
      webSearchProvider: "tavily",
    };

    let enrichedMessages = [...messages];
    const metadataSources: SourceCitation[] = [];
    let usedWebSearch = false;
    const toolsUsed: string[] = [];

    if (useRag && messages.length > 0) {
      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      if (lastUser) {
        const chunks = await searchChunks(
          lastUser.content,
          appSettings.embedModel,
          RAG_TOP_K
        );
        if (chunks.length > 0) {
          metadataSources.push(
            ...chunks.map((c) => ({
              title: c.documentName,
              url: "",
              snippet: c.text.slice(0, 200),
            }))
          );
          const context = chunks
            .map((c) => `[${c.documentName}]: ${c.text}`)
            .join("\n\n");
          enrichedMessages = [
            {
              role: "system",
              content: `Use the following document context to answer the user's question. If the context doesn't contain relevant information, say so.\n\n${context}`,
            },
            ...messages,
          ];
        }
      }
    }

    const responseMetadata = {
      sources: metadataSources,
      usedWebSearch,
      toolsUsed,
    };

    if (useTools) {
      const { content, toolCalls } = await chatCompletion(
        enrichedMessages,
        model,
        AGENT_TOOLS
      );

      if (toolCalls.length > 0) {
        const toolMessages: OllamaMessage[] = [
          ...enrichedMessages,
          { role: "assistant", content: content || "" },
        ];

        for (const call of toolCalls) {
          toolsUsed.push(call.name);
          const result = await executeTool(
            call.name,
            call.arguments,
            appSettings
          );

          if (result.sources) {
            metadataSources.push(...result.sources);
          }
          if (result.usedWebSearch) {
            usedWebSearch = true;
          }

          toolMessages.push({
            role: "tool",
            content: result.content,
            tool_name: call.name,
          });
        }

        responseMetadata.sources = metadataSources;
        responseMetadata.usedWebSearch = usedWebSearch;
        responseMetadata.toolsUsed = toolsUsed;

        if (stream) {
          const ollamaStream = streamChat(toolMessages, model);
          return new Response(ollamaStream, {
            headers: buildChatHeaders(responseMetadata),
          });
        }

        const final = await chatCompletion(toolMessages, model);
        return NextResponse.json({
          content: final.content,
          metadata: responseMetadata,
        });
      }
    }

    if (stream) {
      const ollamaStream = streamChat(enrichedMessages, model);
      return new Response(ollamaStream, {
        headers: buildChatHeaders(responseMetadata),
      });
    }

    const result = await chatCompletion(enrichedMessages, model);
    return NextResponse.json({
      content: result.content,
      metadata: responseMetadata,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Chat request failed",
      },
      { status: 500 }
    );
  }
}
