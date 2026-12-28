# Web app

The first Open Assistant OS web-app MVP is a lightweight, dependency-free dashboard prototype.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

## Included in this preview

- Responsive workspace layout and navigation
- Dashboard overview with task cards
- Add and complete local demo tasks (browser session only)
- Interactive assistant preview with sample responses
- Placeholder navigation for upcoming modules

## Important

The assistant is **not connected to an AI provider yet**. Chat replies are preview responses. Tasks are held in page memory and are not persisted. Do not use this preview for sensitive or production data.

## Next implementation steps

1. Add a backend API and authentication.
2. Implement provider configuration with server-side secret storage.
3. Add a provider-agnostic AI interface and streaming chat.
4. Persist conversations and tasks with user-controlled retention.
5. Add tests, accessibility checks and deployment documentation.
