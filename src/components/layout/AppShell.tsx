"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { useConversations } from "@/features/chat/hooks/useConversations";
import { LocalBadge } from "@/components/layout/LocalBadge";
import { KeyboardShortcutsDialog } from "@/components/layout/KeyboardShortcutsDialog";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { conversations, create, remove, rename } = useConversations();

  const handleNewChat = useCallback(async () => {
    const conv = await create();
    router.push(`/chat/${conv.id}`);
  }, [create, router]);

  useEffect(() => {
    const checkSetup = async () => {
      const response = await fetch("/api/health");
      const health = await response.json();
      if (!health.ready && window.location.pathname !== "/setup") {
        router.push("/setup");
      }
    };
    checkSetup();
  }, [router]);

  return (
    <div className="flex h-screen flex-col">
      <KeyboardShortcutsDialog />
      <div className="flex flex-1 overflow-hidden">
        <ChatSidebar
          conversations={conversations}
          onNewChat={handleNewChat}
          onDeleteChat={async (id) => {
            await remove(id);
            router.push("/chat");
          }}
          onRenameChat={rename}
        />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
      <footer className="flex justify-center border-t py-2">
        <LocalBadge />
      </footer>
    </div>
  );
}
