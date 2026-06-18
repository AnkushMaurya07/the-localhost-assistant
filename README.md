# Local AI Workspace

A privacy-focused, local-first AI workspace. Chat with local LLMs, upload documents for Q&A, and use agent tools — all on your machine.

## Goal Points

See [GOALS.md](./GOALS.md) for V1 feature checklist and success criteria.

## Prerequisites

1. **Node.js** 18+ ([nodejs.org](https://nodejs.org))
2. **Ollama** ([ollama.com](https://ollama.com)) — install and start the Ollama app

## Quick Start

### Windows

```bash
start.bat
```

### Mac / Linux

```bash
chmod +x start.sh
./start.sh
```

### Manual

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The setup wizard will guide you through pulling required models.

## Features (V1)

- Chat with local Ollama models (streaming)
- Multiple conversations with local history (IndexedDB)
- File upload (PDF, DOCX, TXT, MD) with document Q&A (RAG)
- LanceDB vector search on local disk
- Opt-in web search with source citations
- Agent tools (document search, read file, web search)
- Settings page (models, web search API key)
- First-run setup wizard

## Architecture

See [docs/architecture.md](./docs/architecture.md) and [docs/adrs/](./docs/adrs/).

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama API |
| `DATA_DIR` | `./data` | Uploads and vectors |
| `PORT` | `3000` | Server port |

## Recommended Models

- Chat: `llama3.1`
- Embeddings: `nomic-embed-text`

Pull them in the setup wizard or via:

```bash
ollama pull llama3.1
ollama pull nomic-embed-text
```

## Privacy

All chat history stays in your browser (IndexedDB). Documents and vectors stay in `./data/` on your machine. Internet is only used when you explicitly enable web search in Settings.

## Development

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Production server
npm run lint     # ESLint
```

## Project Structure

```
src/
├── app/           # Routes and API handlers
├── features/      # Feature modules
├── services/      # Server-only logic
├── lib/           # Shared utilities
├── stores/        # Zustand UI state
└── components/ui/ # ShadCN components
```
