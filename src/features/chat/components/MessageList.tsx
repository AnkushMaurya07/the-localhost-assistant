"use client";

import { MessageBubble } from "./MessageBubble";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import type { Message } from "@/types";

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
}

export function MessageList({ messages, isStreaming }: MessageListProps) {
  const lastContent = messages[messages.length - 1]?.content ?? "";
  const { bottomRef, containerRef } = useAutoScroll(
    [messages.length, lastContent, isStreaming],
    messages.length > 0
  );

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 min-h-0 flex-col items-center justify-center gap-3 p-8 text-center">
        <h2 className="text-xl font-semibold">Local AI Workspace</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Chat with your local LLM, upload documents for Q&A, and keep everything
          private on your machine.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 min-h-0 overflow-y-auto px-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 py-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isStreaming && messages[messages.length - 1]?.content === "" && (
          <div className="animate-pulse text-sm text-muted-foreground">
            Thinking...
          </div>
        )}
        <div ref={bottomRef} className="h-px shrink-0" aria-hidden />
      </div>
    </div>
  );
}
