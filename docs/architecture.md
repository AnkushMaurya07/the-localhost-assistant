# Architecture — Local AI Workspace

## Overview

Local AI Workspace is a privacy-focused assistant that runs entirely on the user's machine. Next.js serves as the local runtime; Ollama provides LLM and embeddings; LanceDB stores vectors on disk; IndexedDB stores chat history in the browser.

## Layers

```
Frontend Layer
├── Chat UI
├── File Explorer
├── Settings
└── Setup Wizard

Application Layer
├── Chat Service (streaming)
├── Document Service (upload, parse, chunk)
├── Search Service (vector + web)
└── Tool Executor (agent loop)

Storage Layer
├── IndexedDB (conversations, messages, settings)
├── LanceDB (document embeddings)
└── Local filesystem (raw uploads under DATA_DIR)

AI Layer
├── Ollama (chat + embeddings)
└── Tool definitions (JSON schema)

External Layer (opt-in)
└── Web search APIs
```

## Data Flow

### Chat (no documents)

```
User input → /api/chat → Ollama stream → UI
         ↘ IndexedDB persist
```

### Document Q&A (RAG)

```
Upload → /api/documents → parse → chunk → embed → LanceDB
Query  → /api/search → top-k chunks → inject context → /api/chat → Ollama
```

### Agent tools

```
User message → Ollama (with tools) → tool call → execute locally → feed result back → final response
```

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Runtime | Local Next.js | Full-stack in one process, API routes proxy Ollama |
| Chat storage | IndexedDB (Dexie) | Fast, private, browser-native |
| Vector storage | LanceDB on disk | Scales beyond browser memory limits |
| LLM | Ollama | Industry standard for local inference |
| Deployment | Never hosted SaaS | Privacy guarantee requires local execution |

## Directory Structure

```
src/
├── app/           # Routes and API handlers
├── features/      # Feature modules (chat, documents, settings, ai)
├── services/      # Server-only business logic
├── lib/           # Shared utilities
├── hooks/         # Shared React hooks
├── types/         # Shared TypeScript types
├── stores/        # Zustand UI state
└── components/ui/ # ShadCN primitives
```

## Environment

| Variable | Default | Purpose |
|----------|---------|---------|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama API endpoint |
| `DATA_DIR` | `./data` | Uploads, LanceDB tables |
| `PORT` | `3000` | Next.js server port |
