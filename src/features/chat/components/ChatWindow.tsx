"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useChat } from "@/features/chat/hooks/useChat";
import { useMessages } from "@/features/chat/hooks/useConversations";
import { useConversations } from "@/features/chat/hooks/useConversations";
import { useUIStore } from "@/stores/ui-store";
import { SystemStatusBanner } from "@/components/layout/SystemStatusBanner";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { HealthStatus, Message } from "@/types";

interface ChatWindowProps {
  conversationId: string;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const { messages, append, refresh } = useMessages(conversationId);
  const { rename } = useConversations();
  const { useRag, useTools, setUseRag, setUseTools } = useUIStore();
  const [streamPreview, setStreamPreview] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => null);
  }, []);

  const handleMessageAdded = useCallback(
    async (message: Omit<Message, "id" | "createdAt">) => {
      const saved = await append(message);
      return saved;
    },
    [append]
  );

  const { sendMessage, isStreaming, stopStreaming } = useChat({
    conversationId,
    onMessageAdded: handleMessageAdded,
    onTitleGenerated: (title) => rename(conversationId, title),
    onStreamUpdate: setStreamPreview,
  });

  const displayMessages = useMemo(() => {
    if (streamPreview === null || messages.length === 0) return messages;
    const updated = [...messages];
    const lastIdx = updated.length - 1;
    if (updated[lastIdx]?.role === "assistant") {
      updated[lastIdx] = { ...updated[lastIdx], content: streamPreview };
    }
    return updated;
  }, [messages, streamPreview]);

  const handleSend = useCallback(
    async (content: string) => {
      setStreamPreview(null);
      await sendMessage(content, messages);
      setStreamPreview(null);
      await refresh();
    },
    [sendMessage, messages, refresh]
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <SystemStatusBanner health={health} />
      <div className="flex items-center gap-4 border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <Switch id="rag" checked={useRag} onCheckedChange={setUseRag} />
          <Label htmlFor="rag" className="text-xs">
            Document Q&A
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="tools"
            checked={useTools}
            onCheckedChange={setUseTools}
          />
          <Label htmlFor="tools" className="text-xs">
            Agent tools
          </Label>
        </div>
        {useTools && (
          <Badge variant="outline" className="text-xs">
            Tools enabled
          </Badge>
        )}
      </div>

      <MessageList
        messages={displayMessages}
        isStreaming={isStreaming}
      />
      <MessageInput
        onSend={handleSend}
        onStop={stopStreaming}
        isStreaming={isStreaming}
      />
    </div>
  );
}
