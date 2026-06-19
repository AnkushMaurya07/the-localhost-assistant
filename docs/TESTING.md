# Testing Checklist — Local AI Workspace

Run with the app started (`npm run dev` or `npm run start`) and Ollama running.

## Automated smoke test

```bash
npm run smoke-test
```

## Manual checklist

### Setup
- [ ] Open `http://localhost:3000/setup`
- [ ] All health checks show green (Ollama, chat model, embed model, data dir)
- [ ] Click **Open Workspace** → redirects to chat

### Chat
- [ ] Send a message → streaming response appears
- [ ] Long conversation auto-scrolls to latest message
- [ ] Refresh page → chat history persists
- [ ] Create new chat from sidebar (+)
- [ ] Rename conversation (pencil icon)
- [ ] Delete conversation (trash icon)

### Documents & RAG
- [ ] Go to **Documents** → drag-drop or browse upload a PDF
- [ ] Document appears in list with chunk count
- [ ] In chat, enable **Document Q&A** → ask about uploaded file
- [ ] Response includes document sources under the message
- [ ] Delete document from list

### Settings
- [ ] Chat model dropdown lists Ollama models
- [ ] Save settings → persists after refresh
- [ ] **Export chat history** downloads a JSON file

### Agent tools (optional)
- [ ] Enable **Agent tools** in chat
- [ ] Ask to search documents → tool badge appears
- [ ] Enable web search in Settings + API key → web search tool works

### Privacy
- [ ] Footer shows "Running locally · Data stays on this device"
- [ ] Web search is off by default

## Expected API responses

| Endpoint | Expected |
|----------|----------|
| `GET /api/health` | `{ ready: true, ollama: true, ... }` |
| `GET /api/models` | `{ models: [...] }` |
| `GET /api/documents` | `{ documents: [...] }` |
| `POST /api/chat` | Streaming text response |
