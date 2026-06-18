# ADR-004: Why LanceDB for Vector Storage

## Status

Accepted

## Context

Document Q&A requires semantic search over embedded text chunks. Browser-only vector storage does not scale to large document corpora.

## Decision

Use LanceDB on the local filesystem under `DATA_DIR/vectors`.

## Consequences

- Embeddings generated via Ollama, stored in LanceDB tables
- Requires Next.js server process (not static export)
- Tables persist across app restarts
- Windows path handling must use `path.join` consistently
