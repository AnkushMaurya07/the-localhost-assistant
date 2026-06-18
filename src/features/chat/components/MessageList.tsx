"use client";

import { MessageBubble } from "./MessageBubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message } from "@/types";

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
}

export function MessageList({ messages, isStreaming }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <h2 className="text-xl font-semibold">Local AI Workspace</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Chat with your local LLM, upload documents for Q&A, and keep everything
          private on your machine.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 px-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 py-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isStreaming && messages[messages.length - 1]?.content === "" && (
          <div className="text-sm text-muted-foreground animate-pulse">
            Thinking...
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
