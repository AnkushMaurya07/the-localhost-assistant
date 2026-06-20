"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarkdownContent } from "@/features/chat/components/MarkdownContent";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import type { Message } from "@/types";
import { Bot, Check, Copy, FileText, Globe, User, Wrench } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const { copy, copied } = useCopyToClipboard();

  return (
    <div
      className={cn(
        "group flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </div>
      <div
        className={cn(
          "relative max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        )}
      >
        {message.content && (
          <Button
            size="icon-xs"
            variant="ghost"
            className={cn(
              "absolute top-1.5 right-1.5 size-7 opacity-0 transition-opacity group-hover:opacity-100",
              isUser && "text-primary-foreground hover:bg-primary-foreground/10"
            )}
            onClick={() => copy(message.content)}
            aria-label="Copy message"
          >
            {copied ? (
              <Check className="size-3.5 text-green-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
        )}

        {!isUser && (message.usedWebSearch || message.toolsUsed?.length) && (
          <div className="mb-2 flex flex-wrap gap-1">
            {message.usedWebSearch && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Globe className="size-3" />
                Web search used
              </Badge>
            )}
            {message.toolsUsed?.map((tool) => (
              <Badge key={tool} variant="secondary" className="gap-1 text-xs">
                <Wrench className="size-3" />
                {tool.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>
        )}

        {isUser ? (
          <p className="whitespace-pre-wrap pr-6">{message.content}</p>
        ) : (
          <div className="pr-6">
            <MarkdownContent content={message.content} />
          </div>
        )}

        {message.sources && message.sources.length > 0 && (
          <div className="mt-3 border-t border-border/50 pt-2">
            <p className="mb-2 flex items-center gap-1 text-xs font-medium opacity-70">
              <FileText className="size-3" />
              Sources
            </p>
            <div className="flex flex-col gap-1">
              {message.sources.map((source, i) =>
                source.url ? (
                  <a
                    key={i}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline opacity-80 hover:opacity-100"
                  >
                    {source.title}
                  </a>
                ) : (
                  <div
                    key={i}
                    className="rounded-md bg-background/40 px-2 py-1 text-xs"
                  >
                    <span className="font-medium">{source.title}</span>
                    {source.snippet && (
                      <p className="mt-0.5 line-clamp-2 opacity-70">
                        {source.snippet}
                      </p>
                    )}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
