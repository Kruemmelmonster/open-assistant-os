# Web app

The web app is a dependency-free dashboard served by the Node.js backend.

## Run locally

From the repository root:

```bash
cp .env.example .env
# Configure OPENAI_API_KEY or switch AI_PROVIDER to ollama
npm start
```

Open http://127.0.0.1:3000. Node.js 20 or newer is required. See [../server/README.md](../server/README.md) for provider setup.

## Included

- Responsive workspace dashboard and navigation
- Real chat requests through the backend API
- OpenAI and Ollama provider status
- Tasks with add/complete actions
- Browser-local task and conversation history
- Friendly error states when the backend or provider is unavailable

## Data and privacy

Task and chat history currently live in the browser's localStorage for this browser profile. They are not synchronized and are not encrypted by this app. Clear the browser's site data to remove them. The provider API key remains on the backend and is never sent to the browser.

## Limitations

This is a local single-user MVP. There is no login, server-side database, multi-user isolation, document upload, automation execution, or production deployment hardening. Do not expose it publicly or use it for sensitive information yet.
