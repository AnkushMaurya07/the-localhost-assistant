"use client";

import { useCallback, useRef, useState } from "react";
import { getSettings } from "@/lib/indexeddb";
import { updateMessage } from "@/lib/indexeddb";
import { parseChatMetadata } from "@/lib/chat-metadata";
import { useUIStore } from "@/stores/ui-store";
import type { Message } from "@/types";

interface UseChatOptions {
  conversationId: string;
  onMessageAdded: (message: Omit<Message, "id" | "createdAt">) => Promise<Message>;
  onTitleGenerated?: (title: string) => void;
  onStreamUpdate?: (content: string) => void;
}

export function useChat({
  conversationId,
  onMessageAdded,
  onTitleGenerated,
  onStreamUpdate,
}: UseChatOptions) {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const { useRag, useTools } = useUIStore();

  const sendMessage = useCallback(
    async (content: string, history: Message[]) => {
      if (!content.trim() || isStreaming) return;

      setIsStreaming(true);
      abortRef.current = new AbortController();

      await onMessageAdded({
        conversationId,
        role: "user",
        content: content.trim(),
      });

      const assistantMessage = await onMessageAdded({
        conversationId,
        role: "assistant",
        content: "",
      });

      try {
        const settings = await getSettings();
        const apiMessages = [
          ...history.map((m) => ({ role: m.role, content: m.content })),
          { role: "user" as const, content: content.trim() },
        ];

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: apiMessages,
            model: settings.chatModel,
            stream: true,
            useRag,
            useTools,
            settings,
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error ?? "Chat failed");
        }

        const metadata = parseChatMetadata(response.headers);

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullContent += decoder.decode(value, { stream: true });
          onStreamUpdate?.(fullContent);
          await updateMessage(assistantMessage.id, { content: fullContent });
        }

        await updateMessage(assistantMessage.id, {
          content: fullContent,
          sources: metadata.sources.length > 0 ? metadata.sources : undefined,
          usedWebSearch: metadata.usedWebSearch,
          toolsUsed:
            metadata.toolsUsed.length > 0 ? metadata.toolsUsed : undefined,
        });

        if (
          history.length === 0 &&
          onTitleGenerated &&
          fullContent.length > 0
        ) {
          const title =
            content.trim().slice(0, 50) +
            (content.trim().length > 50 ? "..." : "");
          onTitleGenerated(title);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          const message =
            error instanceof Error ? error.message : "Something went wrong";
          await updateMessage(assistantMessage.id, {
            content: `Error: ${message}`,
          });
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [conversationId, isStreaming, onMessageAdded, onTitleGenerated, onStreamUpdate, useRag, useTools]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return { sendMessage, isStreaming, stopStreaming };
}
