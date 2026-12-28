# Open Assistant OS

**An open-source AI assistant for everyone.**

Open Assistant OS is a modular, self-hostable platform designed to help individuals and small businesses manage information and automate everyday work.

> Status: Local single-user MVP. The backend supports OpenAI and Ollama; authentication and server-side database persistence are not implemented yet.

## Goals

- Make useful AI assistance accessible to individuals and small businesses.
- Support self-hosting and user control over data.
- Allow users to connect different AI providers and local models.
- Provide an extensible integration and automation system.
- Build an inclusive, multilingual open-source community.

## Planned modules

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
- [x] Agree on an initial dashboard direction
- [x] Publish the first web-app preview

### Phase 1 — MVP
- [x] Basic web interface
- [ ] Secure configuration management
- [ ] Pluggable AI provider interface
- [ ] Conversation history controls
- [ ] First documented local setup

### Phase 2 — Extensibility
- [ ] Integration interface
- [ ] Permission-aware automation framework
- [ ] Plugin documentation
- [ ] Internationalization

## Run the web preview

Open `apps/web/index.html` in a modern browser. See [apps/web/README.md](apps/web/README.md) for details.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. For bugs and feature proposals, use GitHub Issues.

## Security

Please do not report security vulnerabilities in public issues. Follow the instructions in [SECURITY.md](SECURITY.md).

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
