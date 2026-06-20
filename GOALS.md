# Local AI Workspace — Goal Points

## North Star

A privacy-focused local AI workspace users can run on their own machine. All data stays on-device. Internet is used only when the user explicitly enables web search.

## V1 Goals (Complete)

- [x] **G1** — Project scaffold (Next.js, TypeScript, Tailwind, feature-based architecture)
- [x] **G2** — Chat UI with sidebar, message list, and input
- [x] **G3** — Local chat history persisted in IndexedDB
- [x] **G4** — Multiple conversations (create, switch, delete)
- [x] **G5** — Ollama integration with streaming responses
- [x] **G6** — File upload (PDF, DOCX) with parsing and chunking
- [x] **G7** — Document Q&A via LanceDB vector search (RAG)
- [x] **G8** — Opt-in web search with source citations (backend)
- [x] **G9** — Agent tools (search documents, read file, web search)
- [x] **G10** — Settings page (model picker, web search toggle, API keys)
- [x] **G11** — First-run setup wizard + health checks
- [x] **G12** — One-command launcher (`start.bat` / `start.sh`)

## Phase 2 — Polish & Production Readiness (Complete)

- [x] **G13** — Ollama model dropdown (live list from `/api/models`)
- [x] **G14** — Markdown rendering for assistant messages
- [x] **G15** — RAG source citations shown in chat UI
- [x] **G16** — Tool/web-search usage indicators on messages
- [x] **G17** — Conversation rename in sidebar
- [x] **G18** — Improved error states when Ollama or models unavailable
- [x] **G19** — API input validation and safer file upload checks
- [x] **G20** — End-to-end smoke test script / manual test checklist
- [x] **G21** — Export chat history (JSON)
- [x] **G22** — Drag-and-drop file upload on Documents
- [x] **G23** — Chat auto-scroll as conversation grows

## Phase 3 — UX Enhancements (Complete)

- [x] **G24** — Import chat history from JSON export
- [x] **G25** — Copy message / code block buttons
- [x] **G26** — Keyboard shortcut reference (`?` dialog + hints)
- [x] **G27** — Upload progress indicator for large files

## Phase 4 — Next Up

- [ ] **G28** — Clear all chat history action
- [ ] **G29** — Regenerate last assistant response
- [ ] **G30** — Search conversations in sidebar
- [ ] **G31** — System prompt / custom instructions in settings

## V2 (Deferred)

- Desktop wrapper (Tauri/Electron)
- Bundled Ollama installer
- Multi-user / auth
- Cloud sync
- Voice input/output
- Plugin system

## Success Criteria

1. User installs Ollama, runs `start.bat`, browser opens to the app
2. Setup wizard confirms Ollama + models are ready
3. User can chat with a local LLM with streaming
4. User can upload a PDF and ask questions about it
5. Chat history survives page refresh
6. Web search is off by default; when enabled, responses cite sources
