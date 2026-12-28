# AI Core

The AI Core package defines the provider boundary for Open Assistant OS.

## Current adapters

- OpenAI Chat Completions API (server-side key)
- Ollama local chat API

The server creates a provider with `createAIProvider(config)`. Each adapter exposes a safe public `status` object and a `chat(messages)` method. Credentials are only read by the server and are never returned by the status endpoint.

## Adding another provider

Implement an adapter that accepts the normalized `{ role, content }` message format and returns assistant text. Keep provider credentials server-side, set explicit request timeouts, validate upstream responses, and never expose secrets through status or error responses.

## Scope

This is an initial provider abstraction, not yet a stable public SDK. Streaming, retries, token accounting, structured tool calls, and provider capability negotiation remain future work.
