"use client";

import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ChatWindow } from "@/features/chat/components/ChatWindow";

export default function ChatPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <AppShell>
      <ChatWindow conversationId={id} />
    </AppShell>
  );
}
