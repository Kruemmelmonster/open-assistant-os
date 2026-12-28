# Backend

Open Assistant OS uses a small Node.js HTTP server with no runtime dependencies.

## Requirements

- Node.js 20 or newer
- An OpenAI API key **or** a locally running Ollama instance and downloaded model

## Setup

From the repository root:

```bash
cp .env.example .env
```

Edit `.env`. For OpenAI, set `OPENAI_API_KEY`. For Ollama, set `AI_PROVIDER=ollama` and ensure Ollama is running locally with the model in `OLLAMA_MODEL`.

Start the app:

```bash
npm start
```

Open http://127.0.0.1:3000. For development, use `npm run dev`.

## API

- `GET /api/status` — provider configuration status (never returns secrets)
- `POST /api/chat` — accepts `{ "messages": [{ "role": "user", "content": "..." }] }` and returns `{ "answer": "...", "provider": "...", "model": "..." }`

The API validates roles and message sizes, limits requests per client, applies upstream timeouts, and keeps provider credentials on the server. It intentionally binds to localhost by default.

## Current limitations

This is a single-user local MVP, not a production deployment. There is no authentication, durable server-side database, multi-user isolation, CSRF/session layer, or streaming yet. Do not expose the server to the public internet or store sensitive data until those protections are implemented. The browser stores demo tasks and chat history in localStorage; clear them from your browser to remove them.
