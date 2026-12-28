# Open Assistant OS

**An open-source AI assistant for everyone.**

Open Assistant OS is a modular, self-hostable platform designed to help individuals and small businesses manage information and automate everyday work.

> Status: Local single-user MVP. The backend supports OpenAI and Ollama. Authentication and server-side database persistence are not implemented yet.

## Goals

- Make useful AI assistance accessible to individuals and small businesses.
- Support self-hosting and user control over data.
- Allow users to connect different AI providers and local models.
- Provide an extensible integration and automation system.
- Build an inclusive, multilingual open-source community.

## Modules

| Module | Purpose | Status |
|---|---|---|
| AI Core | Provider-agnostic model interface (OpenAI, Ollama) | Initial adapters |
| Web App | Responsive dashboard, chat and local task history | MVP |
| Automations | User-approved task workflows | Planned |
| Integrations | Connectors for external services | Planned |
| Documentation | Setup, guides, architecture and security notes | In progress |

## Project principles

1. Privacy and security by design.
2. Clear user consent before consequential actions.
3. Transparent, documented behavior.
4. Modular architecture and replaceable providers.
5. Accessibility and internationalization.

## Roadmap

### Phase 0 — Foundation
- [x] Define project name and initial scope
- [x] Add repository documentation and license
- [x] Publish the first web-app preview

### Phase 1 — Local MVP
- [x] Responsive dashboard and task management
- [x] Node.js backend with local-first defaults
- [x] Server-side OpenAI and Ollama adapters
- [x] Browser-local chat and task history
- [x] Documented local setup and security limitations
- [ ] Automated tests and CI

### Phase 2 — Multi-user foundation
- [ ] Authentication and secure sessions
- [ ] Server-side database, migrations and backups
- [ ] Per-user data isolation and retention controls
- [ ] Streaming chat and provider settings UI

### Phase 3 — Extensibility
- [ ] Integration interface
- [ ] Permission-aware automation framework
- [ ] Plugin documentation
- [ ] Internationalization

## Run locally

Requirements: Node.js 20 or newer.

```bash
cp .env.example .env
# Add OPENAI_API_KEY to .env, or configure AI_PROVIDER=ollama
npm start
```

Then open http://127.0.0.1:3000. For more detail, read [apps/server/README.md](apps/server/README.md) and [apps/web/README.md](apps/web/README.md).

## Security

This is a local single-user MVP, not a production deployment. Do not expose it directly to the public internet or use it for sensitive information. Review [docs/SECURITY.md](docs/SECURITY.md) before running it.

Never commit `.env` or credentials.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. For bugs and feature proposals, use GitHub Issues.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
