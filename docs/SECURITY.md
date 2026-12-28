# Security notes

Open Assistant OS is currently a local single-user MVP. It is not ready to be exposed directly to the public internet.

## Current safeguards

- Provider API keys are read by the Node.js backend from `.env`; the browser never receives them.
- The server binds to `127.0.0.1` by default.
- Chat input is validated and bounded in size and message count.
- The chat endpoint has a basic in-memory per-client request limit and upstream timeouts.
- Static responses include basic browser security headers.
- The status endpoint exposes provider name and model only, never credentials.

## Before public deployment

Do not expose this MVP publicly until the project has implemented and reviewed:

1. Authentication, secure sessions, CSRF protection, and authorization.
2. Per-user data isolation and a durable database with backup and deletion controls.
3. Stronger rate limiting, abuse controls, audit logging, and operational monitoring.
4. Reverse-proxy TLS, secure cookie policy, trusted-host validation, and deployment hardening.
5. A formal threat model and security review.

Never commit `.env`, API keys, access tokens, or private user data. Rotate any credential that has been exposed.
