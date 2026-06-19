import Dexie, { type EntityTable } from "dexie";
import type { AppSettings, Conversation, Message } from "@/types";
import {
  DEFAULT_CHAT_MODEL,
  DEFAULT_EMBED_MODEL,
} from "@/lib/constants";

export const DEFAULT_SETTINGS: AppSettings = {
  chatModel: DEFAULT_CHAT_MODEL,
  embedModel: DEFAULT_EMBED_MODEL,
  webSearchEnabled: false,
  webSearchApiKey: "",
  webSearchProvider: "tavily",
};

class LocalAIDatabase extends Dexie {
  conversations!: EntityTable<Conversation, "id">;
  messages!: EntityTable<Message, "id">;
  settings!: EntityTable<AppSettings & { id: string }, "id">;

  constructor() {
    super("local-ai-workspace");

    this.version(1).stores({
      conversations: "id, updatedAt, createdAt",
      messages: "id, conversationId, createdAt",
      settings: "id",
    });
  }
}

export const db = new LocalAIDatabase();

export async function getSettings(): Promise<AppSettings> {
  const stored = await db.settings.get("app");
  return stored ?? DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await db.settings.put({ ...settings, id: "app" });
}

export async function getConversations(): Promise<Conversation[]> {
  return db.conversations.orderBy("updatedAt").reverse().toArray();
}

export async function getConversation(
  id: string
): Promise<Conversation | undefined> {
  return db.conversations.get(id);
}

export async function createConversation(
  title = "New chat"
): Promise<Conversation> {
  const now = new Date();
  const conversation: Conversation = {
    id: crypto.randomUUID(),
    title,
    createdAt: now,
    updatedAt: now,
  };
  await db.conversations.add(conversation);
  return conversation;
}

export async function updateConversation(
  id: string,
  updates: Partial<Pick<Conversation, "title" | "updatedAt">>
): Promise<void> {
  await db.conversations.update(id, updates);
}

export async function deleteConversation(id: string): Promise<void> {
  await db.transaction("rw", db.conversations, db.messages, async () => {
    await db.messages.where("conversationId").equals(id).delete();
    await db.conversations.delete(id);
  });
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  return db.messages
    .where("conversationId")
    .equals(conversationId)
    .sortBy("createdAt");
}

export async function addMessage(
  message: Omit<Message, "id" | "createdAt">
): Promise<Message> {
  const fullMessage: Message = {
    ...message,
    id: crypto.randomUUID(),
    createdAt: new Date(),
  };
  await db.messages.add(fullMessage);
  await db.conversations.update(message.conversationId, {
    updatedAt: new Date(),
  });
  return fullMessage;
}

export async function updateMessage(
  id: string,
  updates: Partial<
    Pick<Message, "content" | "sources" | "usedWebSearch" | "toolsUsed">
  >
): Promise<void> {
  await db.messages.update(id, updates);
}

export interface ChatExport {
  exportedAt: string;
  version: 1;
  conversations: Conversation[];
  messages: Message[];
}

export async function exportChatHistory(): Promise<ChatExport> {
  const conversations = await getConversations();
  const messages = await db.messages.orderBy("createdAt").toArray();

  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    conversations,
    messages,
  };
}

export function downloadChatExport(data: ChatExport): void {
  const date = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `local-ai-chats-${date}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
