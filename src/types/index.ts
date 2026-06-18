export interface Conversation {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: Date;
  sources?: SourceCitation[];
  usedWebSearch?: boolean;
  toolsUsed?: string[];
}

export interface SourceCitation {
  title: string;
  url: string;
  snippet?: string;
}

export interface DocumentRecord {
  id: string;
  name: string;
  type: string;
  size: number;
  chunkCount: number;
  createdAt: Date;
}

export interface AppSettings {
  chatModel: string;
  embedModel: string;
  webSearchEnabled: boolean;
  webSearchApiKey: string;
  webSearchProvider: "tavily" | "brave";
}

export interface HealthStatus {
  ready: boolean;
  ollama: boolean;
  chatModel: boolean;
  embedModel: boolean;
  dataDir: boolean;
  models: string[];
  message?: string;
}

export interface ChatRequest {
  messages: { role: string; content: string }[];
  model: string;
  conversationId?: string;
  useRag?: boolean;
  useTools?: boolean;
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}
