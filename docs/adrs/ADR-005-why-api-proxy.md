# ADR-005: Why API Routes Proxy Ollama

## Status

Accepted

## Context

Ollama runs at `localhost:11434`. Direct browser calls hit CORS restrictions and scatter integration logic across client and server.

## Decision

All Ollama communication goes through Next.js Route Handlers (`/api/chat`, `/api/health`, etc.).

## Consequences

- Single integration point for streaming, model listing, and embeddings
- Client never needs Ollama URL configuration beyond what the server uses
- Enables server-side RAG injection before messages reach Ollama
- Slightly more latency than direct calls — negligible on localhost
