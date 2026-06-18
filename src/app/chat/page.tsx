"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { useConversations } from "@/features/chat/hooks/useConversations";
import { Loader2 } from "lucide-react";

export default function ChatIndexPage() {
  const router = useRouter();
  const { conversations, loading, create } = useConversations();

  useEffect(() => {
    if (loading) return;

    if (conversations.length > 0) {
      router.replace(`/chat/${conversations[0].id}`);
      return;
    }

    create().then((conv) => router.replace(`/chat/${conv.id}`));
  }, [loading, conversations, create, router]);

  return (
    <AppShell>
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    </AppShell>
  );
}
