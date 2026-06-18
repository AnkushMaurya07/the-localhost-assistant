"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Message } from "@/types";
import { Bot, FileText, Globe, User, Wrench } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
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
          "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        )}
      >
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
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm prose-invert max-w-none [&_pre]:bg-background/50 [&_code]:text-xs">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content || "..."}
            </ReactMarkdown>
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
