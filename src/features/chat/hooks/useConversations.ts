"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addMessage,
  createConversation,
  deleteConversation,
  getConversations,
  getMessages,
  updateConversation,
} from "@/lib/indexeddb";
import type { Conversation, Message } from "@/types";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await getConversations();
    setConversations(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(async (title?: string) => {
    const conversation = await createConversation(title);
    await refresh();
    return conversation;
  }, [refresh]);

  const remove = useCallback(
    async (id: string) => {
      await deleteConversation(id);
      await refresh();
    },
    [refresh]
  );

  const rename = useCallback(
    async (id: string, title: string) => {
      await updateConversation(id, { title, updatedAt: new Date() });
      await refresh();
    },
    [refresh]
  );

  return { conversations, loading, create, remove, rename, refresh };
}

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    setLoading(true);
    const list = await getMessages(conversationId);
    setMessages(list);
    setLoading(false);
  }, [conversationId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const append = useCallback(
    async (message: Omit<Message, "id" | "createdAt">) => {
      const saved = await addMessage(message);
      setMessages((prev) => [...prev, saved]);
      return saved;
    },
    []
  );

  return { messages, loading, append, refresh };
}
