"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { Conversation } from "@/types";
import {
  FileText,
  MessageSquarePlus,
  Pencil,
  Settings,
  Trash2,
} from "lucide-react";

interface ChatSidebarProps {
  conversations: Conversation[];
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
}

export function ChatSidebar({
  conversations,
  onNewChat,
  onDeleteChat,
  onRenameChat,
}: ChatSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const commitRename = (id: string) => {
    const title = editTitle.trim();
    if (title) onRenameChat(id, title);
    setEditingId(null);
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between p-4">
        <h1 className="text-sm font-semibold">Local AI</h1>
        <Button size="icon" variant="ghost" onClick={onNewChat}>
          <MessageSquarePlus className="size-4" />
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2 py-2">
        <div className="flex flex-col gap-1">
          {conversations.map((conv) => {
            const isActive = pathname === `/chat/${conv.id}`;
            const isEditing = editingId === conv.id;

            return (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center gap-1 rounded-lg",
                  isActive && "bg-sidebar-accent"
                )}
              >
                {isEditing ? (
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => commitRename(conv.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(conv.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="mx-1 h-8 text-sm"
                    autoFocus
                  />
                ) : (
                  <button
                    onClick={() => router.push(`/chat/${conv.id}`)}
                    className="flex flex-1 flex-col items-start gap-0.5 px-3 py-2 text-left text-sm"
                  >
                    <span className="w-full truncate font-medium">
                      {conv.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(
                        conv.updatedAt instanceof Date
                          ? conv.updatedAt
                          : new Date(conv.updatedAt)
                      )}
                    </span>
                  </button>
                )}
                {!isEditing && (
                  <>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7 opacity-0 group-hover:opacity-100"
                      onClick={() => startRename(conv)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7 opacity-0 group-hover:opacity-100"
                      onClick={() => onDeleteChat(conv.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <Separator />

      <div className="flex flex-col gap-1 p-2">
        <Link
          href="/documents"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
        >
          <FileText className="size-4" />
          Documents
        </Link>
        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
        >
          <Settings className="size-4" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
