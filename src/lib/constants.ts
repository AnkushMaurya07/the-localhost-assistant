export const APP_NAME = "Local AI Workspace";

export const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";

export const DATA_DIR = process.env.DATA_DIR ?? "./data";

export const DEFAULT_CHAT_MODEL = "llama3.1";
export const DEFAULT_EMBED_MODEL = "nomic-embed-text";

export const MAX_UPLOAD_SIZE_MB = 20;
export const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"] as const;
export const CHUNK_SIZE = 800;
export const CHUNK_OVERLAP = 100;
export const RAG_TOP_K = 5;

export const RECOMMENDED_MODELS = {
  chat: DEFAULT_CHAT_MODEL,
  embed: DEFAULT_EMBED_MODEL,
} as const;
