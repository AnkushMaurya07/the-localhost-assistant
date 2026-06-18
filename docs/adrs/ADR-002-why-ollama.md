# ADR-002: Why Ollama

## Status

Accepted

## Context

V1 requires local LLM inference and embeddings with no cloud AI dependency.

## Decision

Use Ollama as the sole AI provider for chat completions and embeddings.

## Consequences

- Users must install Ollama separately (guided in setup wizard)
- Recommended models: `llama3.1` (chat), `nomic-embed-text` (embeddings)
- API routes proxy all Ollama calls through `OLLAMA_BASE_URL`
- Tool calling support depends on model choice; document compatible models in settings
