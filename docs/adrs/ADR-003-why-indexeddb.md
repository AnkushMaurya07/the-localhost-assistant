# ADR-003: Why IndexedDB for Chat History

## Status

Accepted

## Context

Conversations and messages must persist across page refreshes without a cloud database.

## Decision

Store chat history in IndexedDB via Dexie on the client.

## Consequences

- Zero server-side DB setup for chat
- Data stays in the user's browser profile on their machine
- Settings (model choice, web search toggle, API keys) also stored in IndexedDB
- Clearing browser data will erase chat history — acceptable for V1 local product
