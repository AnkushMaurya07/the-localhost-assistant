# ADR-001: Why Next.js as Local Runtime

## Status

Accepted

## Context

We need a full-stack framework that can serve a rich UI, handle file uploads, proxy Ollama streaming, and access the local filesystem for LanceDB and document storage.

## Decision

Use Next.js (App Router) as a **locally run application**, not a hosted SaaS.

## Consequences

- Route Handlers proxy Ollama (avoids browser CORS issues)
- Server-side code can read/write `DATA_DIR` for vectors and uploads
- Single `npm run start` launches the entire product
- Must not deploy to Vercel/serverless — LanceDB and filesystem require a persistent Node process
