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

function parseDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date();
}

function normalizeConversation(raw: Record<string, unknown>): Conversation {
  return {
    id: String(raw.id),
    title: String(raw.title ?? "Imported chat"),
    createdAt: parseDate(raw.createdAt),
    updatedAt: parseDate(raw.updatedAt),
  };
}

function normalizeMessage(raw: Record<string, unknown>): Message {
  return {
    id: String(raw.id),
    conversationId: String(raw.conversationId),
    role: raw.role as Message["role"],
    content: String(raw.content ?? ""),
    createdAt: parseDate(raw.createdAt),
    sources: Array.isArray(raw.sources) ? raw.sources : undefined,
    usedWebSearch:
      typeof raw.usedWebSearch === "boolean" ? raw.usedWebSearch : undefined,
    toolsUsed: Array.isArray(raw.toolsUsed) ? raw.toolsUsed : undefined,
  };
}

export function validateChatExport(data: unknown): ChatExport {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid file: expected JSON object");
  }

  const record = data as Record<string, unknown>;

  if (record.version !== 1) {
    throw new Error("Unsupported export version. Expected version 1.");
  }

  if (!Array.isArray(record.conversations) || !Array.isArray(record.messages)) {
    throw new Error("Invalid export: missing conversations or messages arrays");
  }

  const conversations = record.conversations.map((item) =>
    normalizeConversation(item as Record<string, unknown>)
  );
  const messages = record.messages.map((item) =>
    normalizeMessage(item as Record<string, unknown>)
  );

  for (const message of messages) {
    if (!["user", "assistant", "system"].includes(message.role)) {
      throw new Error(`Invalid message role: ${message.role}`);
    }
  }

  return {
    exportedAt:
      typeof record.exportedAt === "string"
        ? record.exportedAt
        : new Date().toISOString(),
    version: 1,
    conversations,
    messages,
  };
}

export interface ImportResult {
  conversationsAdded: number;
  messagesAdded: number;
  skipped: number;
}

export async function importChatHistory(
  data: ChatExport,
  mode: "merge" | "replace" = "merge"
): Promise<ImportResult> {
  const validated = validateChatExport(data);
  let conversationsAdded = 0;
  let messagesAdded = 0;
  let skipped = 0;

  await db.transaction("rw", db.conversations, db.messages, async () => {
    if (mode === "replace") {
      await db.messages.clear();
      await db.conversations.clear();
    }

    const existingConversationIds = new Set(
      (await db.conversations.toArray()).map((c) => c.id)
    );
    const existingMessageIds = new Set(
      (await db.messages.toArray()).map((m) => m.id)
    );

    for (const conversation of validated.conversations) {
      if (existingConversationIds.has(conversation.id)) {
        skipped++;
        continue;
      }
      await db.conversations.add(conversation);
      conversationsAdded++;
    }

    for (const message of validated.messages) {
      if (existingMessageIds.has(message.id)) {
        skipped++;
        continue;
      }
      await db.messages.add(message);
      messagesAdded++;
    }
  });

  return { conversationsAdded, messagesAdded, skipped };
}
